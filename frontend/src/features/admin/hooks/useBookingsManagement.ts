"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import useAppNotification from "@/shared/hooks/useAppNotification";
import {
  assignBookingRoom as assignBookingRoomRequest,
  changeBookingStatus as changeBookingStatusRequest,
  createStaffBooking as createStaffBookingRequest,
  getPriceChangeQuote,
  getAssignableRooms as getAssignableRoomsRequest,
  getStaffBookings,
  searchRoomAvailability as searchRoomAvailabilityRequest,
} from "../services/bookingsService";
import type {
  BookingStatus,
  CreateBookingInput,
  ManagedBooking,
  AvailableRoomType,
  ManagedRoom,
  RoomAvailabilitySearch,
  StaffBookingsQuery,
} from "../types";

export default function useBookingsManagement(query: StaffBookingsQuery) {
  const router = useRouter();
  const notification = useAppNotification();
  const [bookings, setBookings] = useState<ManagedBooking[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLegacyApi, setIsLegacyApi] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [priceChangeQuote, setPriceChangeQuote] = useState<AvailableRoomType | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadBookings() {
      setIsLoading(true);
      setErrorMessage("");
      const token = getAuthSessionToken();
      if (!token) {
        router.replace("/dang-nhap");
        return;
      }

      try {
        const result = await getStaffBookings(token, query);
        if (isCurrent) {
          setBookings(result.items);
          setTotalCount(result.totalCount);
          setIsLegacyApi(result.isLegacyApi);
        }
      } catch (error) {
        if (!isCurrent) return;
        if (error instanceof ApiError && error.status === 401) {
          clearAuthSession();
          router.replace("/dang-nhap");
          return;
        }
        if (error instanceof ApiError && error.status === 403) {
          router.replace("/");
          return;
        }
        const message =
          error instanceof ApiError ? error.message : "Không thể tải danh sách đặt phòng.";
        setErrorMessage(message);
        notification.error(message);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadBookings();
    return () => {
      isCurrent = false;
    };
  }, [notification, query, retryKey, router]);

  async function runMutation(
    action: (token: string) => Promise<unknown>,
    message: string,
    onPriceChange?: (quote: AvailableRoomType) => void,
  ): Promise<boolean> {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return false;
    }

    setIsSaving(true);
    setErrorMessage("");
    setPriceChangeQuote(null);
    try {
      await action(token);
      notification.success(message);
      setRetryKey((current) => current + 1);
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearAuthSession();
        router.replace("/dang-nhap");
        return false;
      }
      if (error instanceof ApiError && error.status === 403) {
        router.replace("/");
        return false;
      }
      const currentQuote = error instanceof ApiError && error.status === 409
        ? getPriceChangeQuote(error)
        : null;
      if (currentQuote) {
        onPriceChange?.(currentQuote);
        setPriceChangeQuote(currentQuote);
        setErrorMessage("Giá phòng vừa thay đổi. Hãy xem lại mức giá mới bên dưới rồi xác nhận lại.");
        return false;
      }
      notification.error(
        error instanceof ApiError && error.status === 409
          ? "Thao tác không phù hợp với trạng thái hoặc lịch phòng hiện tại."
          : error instanceof ApiError
            ? error.message
            : "Không thể cập nhật đặt phòng.",
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function loadAssignableRooms(
    bookingId: number,
    bookingRoomId: number,
  ): Promise<ManagedRoom[]> {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return [];
    }

    try {
      return await getAssignableRoomsRequest(token, bookingId, bookingRoomId);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearAuthSession();
        router.replace("/dang-nhap");
        return [];
      }
      if (error instanceof ApiError && error.status === 403) {
        router.replace("/");
        return [];
      }
      const message =
        error instanceof ApiError ? error.message : "Không thể tải danh sách phòng trống.";
      setErrorMessage(message);
      return [];
    }
  }

  return {
    bookings,
    totalCount,
    isLegacyApi,
    isLoading,
    isSaving,
    errorMessage,
    priceChangeQuote,
    clearMessages: () => {
      setErrorMessage("");
      setPriceChangeQuote(null);
    },
    retry: () => setRetryKey((current) => current + 1),
    loadAssignableRooms,
    searchRoomAvailability: (search: RoomAvailabilitySearch) => {
      setPriceChangeQuote(null);
      setErrorMessage("");
      return searchRoomAvailabilityRequest(search);
    },
    createBooking: (
      input: CreateBookingInput,
      onPriceChange: (quote: AvailableRoomType) => void,
    ) =>
      runMutation(
        (token) => createStaffBookingRequest(token, input),
        "Đã tạo đặt phòng chờ xác nhận.",
        onPriceChange,
      ),
    changeBookingStatus: (id: number, status: BookingStatus) =>
      runMutation(
        (token) => changeBookingStatusRequest(token, id, status),
        "Đã cập nhật trạng thái đặt phòng.",
      ),
    assignBookingRoom: (
      bookingId: number,
      bookingRoomId: number,
      roomId: number,
    ) =>
      runMutation(
        (token) => assignBookingRoomRequest(token, bookingId, bookingRoomId, roomId),
        "Đã xếp phòng cho đặt phòng.",
      ),
  };
}
