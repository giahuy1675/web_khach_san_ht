"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, getApiErrorMessage } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import useAppNotification from "@/shared/hooks/useAppNotification";
import {
  deleteAmenityGroup as deleteAmenityGroupRequest,
  getAmenityGroups,
  saveAmenityGroup as saveAmenityGroupRequest,
} from "../services/amenitiesService";
import { getManagedRoomTypes } from "../services/roomTypesService";
import type { AmenityGroupInput, ManagedAmenityGroup, ManagedRoomType } from "../types";

export default function useAmenitiesManagement() {
  const router = useRouter();
  const notification = useAppNotification();
  const [groups, setGroups] = useState<ManagedAmenityGroup[]>([]);
  const [roomTypes, setRoomTypes] = useState<ManagedRoomType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadAmenities() {
      setIsLoading(true);
      const token = getAuthSessionToken();
      if (!token) {
        router.replace("/dang-nhap");
        return;
      }

      try {
        const [result, types] = await Promise.all([
          getAmenityGroups(token),
          getManagedRoomTypes(token, true),
        ]);
        if (isCurrent) {
          setGroups(result);
          setRoomTypes(types);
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
        notification.error(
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
  }, [notification, retryKey, router]);

  async function runMutation(
    action: (token: string) => Promise<unknown>,
    message: string,
    conflictMessage: string,
  ): Promise<boolean> {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return false;
    }

    setIsSaving(true);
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
      notification.error(
        error instanceof ApiError && error.status === 409
          ? conflictMessage
          : error instanceof ApiError
            ? getApiErrorMessage(error)
            : "Không thể lưu thay đổi tiện nghi.",
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  return {
    groups,
    roomTypes,
    isLoading,
    isSaving,
    retry: () => setRetryKey((current) => current + 1),
    saveGroup: (id: number | null, input: AmenityGroupInput) =>
      runMutation(
        (token) => saveAmenityGroupRequest(token, id, input),
        id === null ? "Đã thêm nhóm tiện nghi vào tab Chưa gán." : "Đã cập nhật nhóm tiện nghi.",
        "Tiện nghi đã thay đổi. Hãy tải lại và thử lại.",
      ),
    deleteGroup: (id: number) =>
      runMutation(
        (token) => deleteAmenityGroupRequest(token, id),
        "Đã xóa nhóm và các tiện nghi.",
        "Có tiện nghi trong nhóm đang được gắn với hạng phòng. Hãy gỡ trước khi xóa.",
      ),
  };
}
