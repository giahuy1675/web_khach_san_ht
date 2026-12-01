"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import {
  createAmenity as createAmenityRequest,
  deleteAmenity as deleteAmenityRequest,
  getAmenities,
  updateAmenity as updateAmenityRequest,
} from "../services/amenitiesService";
import type { AmenityInput, ManagedAmenity } from "../types";

export default function useAmenitiesManagement() {
  const router = useRouter();
  const [amenities, setAmenities] = useState<ManagedAmenity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadAmenities() {
      setIsLoading(true);
      setErrorMessage("");
      const token = getAuthSessionToken();
      if (!token) {
        router.replace("/dang-nhap");
        return;
      }

      try {
        const result = await getAmenities(token);
        if (isCurrent) setAmenities(result);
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
          error instanceof ApiError ? error.message : "Không thể tải danh sách tiện nghi.",
        );
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadAmenities();
    return () => {
      isCurrent = false;
    };
  }, [retryKey, router]);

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
          ? "Tiện nghi đang được gắn với hạng phòng. Hãy gỡ khỏi các hạng phòng trước khi xóa."
          : error instanceof ApiError
            ? error.message
            : "Không thể lưu thay đổi tiện nghi.",
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  return {
    amenities,
    isLoading,
    isSaving,
    errorMessage,
    successMessage,
    retry: () => setRetryKey((current) => current + 1),
    createAmenity: (input: AmenityInput) =>
      runMutation((token) => createAmenityRequest(token, input), "Đã thêm tiện nghi."),
    updateAmenity: (id: number, input: AmenityInput) =>
      runMutation((token) => updateAmenityRequest(token, id, input), "Đã cập nhật tiện nghi."),
    deleteAmenity: (id: number) =>
      runMutation((token) => deleteAmenityRequest(token, id), "Đã xóa tiện nghi."),
  };
}
