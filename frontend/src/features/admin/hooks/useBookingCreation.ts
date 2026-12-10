"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import useAppNotification from "@/shared/hooks/useAppNotification";
import {
  createStaffBooking as createStaffBookingRequest,
  getPriceChangeQuote,
  searchRoomAvailability,
} from "../services/bookingsService";
import type { AvailableRoomType, CreateBookingInput, RoomAvailabilitySearch } from "../types";

export default function useBookingCreation() {
  const router = useRouter();
  const notification = useAppNotification();
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [priceChangeQuote, setPriceChangeQuote] = useState<AvailableRoomType | null>(null);

  async function createBooking(
    input: CreateBookingInput,
    onPriceChange: (quote: AvailableRoomType) => void,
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
      await createStaffBookingRequest(token, input);
      notification.success("Đã tạo đặt phòng chờ xác nhận.");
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
        onPriceChange(currentQuote);
        setPriceChangeQuote(currentQuote);
        setErrorMessage("Giá phòng vừa thay đổi. Hãy xem lại mức giá mới bên dưới rồi xác nhận lại.");
        return false;
      }

      notification.error(
        error instanceof ApiError && error.status === 409
          ? "Thời gian hoặc hạng phòng vừa thay đổi. Vui lòng kiểm tra lại tình trạng phòng."
          : error instanceof ApiError
            ? error.message
            : "Không thể tạo đặt phòng.",
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  return {
    isSaving,
    errorMessage,
    priceChangeQuote,
    clearMessages: () => {
      setErrorMessage("");
      setPriceChangeQuote(null);
    },
    searchRoomAvailability: (query: RoomAvailabilitySearch) => {
      setPriceChangeQuote(null);
      setErrorMessage("");
      return searchRoomAvailability(query);
    },
    createBooking,
  };
}
