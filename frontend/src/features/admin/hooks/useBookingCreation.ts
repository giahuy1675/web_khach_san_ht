"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import {
  createStaffBooking as createStaffBookingRequest,
  searchRoomAvailability,
} from "../services/bookingsService";
import type { CreateBookingInput } from "../types";

export default function useBookingCreation() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function createBooking(input: CreateBookingInput): Promise<boolean> {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return false;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await createStaffBookingRequest(token, input);
      setSuccessMessage("Đã tạo đặt phòng chờ xác nhận.");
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
    successMessage,
    clearMessages: () => {
      setErrorMessage("");
      setSuccessMessage("");
    },
    searchRoomAvailability,
    createBooking,
  };
}
