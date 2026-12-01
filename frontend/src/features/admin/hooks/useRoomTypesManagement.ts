"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import { getAmenities } from "../services/amenitiesService";
import {
  createRoomType as createRoomTypeRequest,
  deactivateRoomType as deactivateRoomTypeRequest,
  getManagedRoomTypes,
  setRoomTypeAmenities as setRoomTypeAmenitiesRequest,
  updateRoomType as updateRoomTypeRequest,
} from "../services/roomTypesService";
import type {
  ManagedAmenity,
  ManagedRoomType,
  RoomTypeInput,
  RoomTypeUpdateInput,
} from "../types";

export default function useRoomTypesManagement() {
  const router = useRouter();
  const [roomTypes, setRoomTypes] = useState<ManagedRoomType[]>([]);
  const [amenities, setAmenities] = useState<ManagedAmenity[]>([]);
  const [includeInactive, setIncludeInactive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadRoomTypes() {
      setIsLoading(true);
      setErrorMessage("");
      const token = getAuthSessionToken();

      if (!token) {
        router.replace("/dang-nhap");
        return;
      }

      try {
        const [result, amenityList] = await Promise.all([
          getManagedRoomTypes(token, includeInactive),
          getAmenities(token),
        ]);
        if (isCurrent) {
          setRoomTypes(result);
          setAmenities(amenityList);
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
          error instanceof ApiError
            ? error.message
            : "Không thể tải danh sách hạng phòng.",
        );
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadRoomTypes();
    return () => {
      isCurrent = false;
    };
  }, [includeInactive, retryKey, router]);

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
          ? "Không thể thực hiện do dữ liệu đang được sử dụng hoặc bị trùng."
          : error instanceof ApiError
            ? error.message
            : "Không thể lưu thay đổi hạng phòng.",
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  return {
    roomTypes,
    amenities,
    includeInactive,
    setIncludeInactive,
    isLoading,
    isSaving,
    errorMessage,
    successMessage,
    retry: () => setRetryKey((current) => current + 1),
    createRoomType: (input: RoomTypeInput) =>
      runMutation(
        (token) => createRoomTypeRequest(token, input),
        "Đã tạo hạng phòng.",
      ),
    updateRoomType: (id: number, input: RoomTypeUpdateInput) =>
      runMutation(
        (token) => updateRoomTypeRequest(token, id, input),
        "Đã cập nhật hạng phòng.",
      ),
    deactivateRoomType: (id: number) =>
      runMutation(
        (token) => deactivateRoomTypeRequest(token, id),
        "Đã ngừng kinh doanh hạng phòng.",
      ),
    setRoomTypeAmenities: (id: number, amenityIds: number[]) =>
      runMutation(
        (token) => setRoomTypeAmenitiesRequest(token, id, amenityIds),
        "Đã cập nhật tiện nghi của hạng phòng.",
      ),
  };
}
