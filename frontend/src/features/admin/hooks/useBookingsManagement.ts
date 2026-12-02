"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import {
  assignBookingRoom as assignBookingRoomRequest,
  changeBookingStatus as changeBookingStatusRequest,
  createStaffBooking as createStaffBookingRequest,
  getAssignableRooms as getAssignableRoomsRequest,
  getStaffBookings,
  searchRoomAvailability as searchRoomAvailabilityRequest,
} from "../services/bookingsService";
import type {
  BookingStatus,
  CreateBookingInput,
  ManagedBooking,
  ManagedRoom,
  RoomAvailabilitySearch,
  StaffBookingsQuery,
} from "../types";

export default function useBookingsManagement(query: StaffBookingsQuery) {
  const router = useRouter();
  const [bookings, setBookings] = useState<ManagedBooking[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLegacyApi, setIsLegacyApi] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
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
        setErrorMessage(
          error instanceof ApiError ? error.message : "Không thể tải danh sách đặt phòng.",
        );
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadBookings();
    return () => {
      isCurrent = false;
    };
  }, [query, retryKey, router]);

  async function runMutation(
    action: (token: string) => Promise<unknown>,
    message: string,
  ): Promise<boolean> {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return false;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await action(token);
      setSuccessMessage(message);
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
      setErrorMessage(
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
      setErrorMessage(
        error instanceof ApiError ? error.message : "Không thể tải danh sách phòng trống.",
      );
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
    successMessage,
    retry: () => setRetryKey((current) => current + 1),
    loadAssignableRooms,
    searchRoomAvailability: (search: RoomAvailabilitySearch) =>
      searchRoomAvailabilityRequest(search),
    createBooking: (input: CreateBookingInput) =>
      runMutation(
        (token) => createStaffBookingRequest(token, input),
        "Đã tạo đặt phòng chờ xác nhận.",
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
