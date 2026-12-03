"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import useAppNotification from "@/shared/hooks/useAppNotification";
import { getAmenityGroups } from "../services/amenitiesService";
import {
  createRoomType as createRoomTypeRequest,
  deactivateRoomType as deactivateRoomTypeRequest,
  getManagedRoomTypes,
  setRoomTypeAmenityGroups as setRoomTypeAmenityGroupsRequest,
  updateRoomType as updateRoomTypeRequest,
} from "../services/roomTypesService";
import type {
  ManagedAmenityGroup,
  ManagedRoomType,
  RoomTypeInput,
  RoomTypeUpdateInput,
} from "../types";

export default function useRoomTypesManagement() {
  const router = useRouter();
  const notification = useAppNotification();
  const [roomTypes, setRoomTypes] = useState<ManagedRoomType[]>([]);
  const [amenityGroups, setAmenityGroups] = useState<ManagedAmenityGroup[]>([]);
  const [includeInactive, setIncludeInactive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadRoomTypes() {
      setIsLoading(true);
      const token = getAuthSessionToken();

      if (!token) {
        router.replace("/dang-nhap");
        return;
      }

      try {
        const [result, amenityList] = await Promise.all([
          getManagedRoomTypes(token, true),
          getAmenityGroups(token),
        ]);
        if (isCurrent) {
          setRoomTypes(result);
          setAmenityGroups(amenityList);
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
  }, [notification, retryKey, router]);

  async function runMutationResult<T>(
    action: (token: string) => Promise<T>,
    message: string,
  ): Promise<T | null> {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return null;
    }

    setIsSaving(true);
    try {
      const result = await action(token);
      notification.success(message);
      setRetryKey((current) => current + 1);
      return result;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearAuthSession();
        router.replace("/dang-nhap");
        return null;
      }

      if (error instanceof ApiError && error.status === 403) {
        router.replace("/");
        return null;
      }

      notification.error(
        error instanceof ApiError && error.status === 409
          ? "Không thể thực hiện do dữ liệu đang được sử dụng hoặc bị trùng."
          : error instanceof ApiError
            ? error.message
            : "Không thể lưu thay đổi hạng phòng.",
      );
      return null;
    } finally {
      setIsSaving(false);
    }
  }

  async function runMutation(
    action: (token: string) => Promise<unknown>,
    message: string,
  ): Promise<boolean> {
    const result = await runMutationResult(async (token) => {
      await action(token);
      return true;
    }, message);
    return result ?? false;
  }

  async function saveRoomTypeAndAmenities(
    roomTypeId: number | null,
    input: RoomTypeUpdateInput,
    groupIds: number[],
  ): Promise<{ success: boolean; roomType: ManagedRoomType | null }> {
    let savedRoomType: ManagedRoomType | null = null;
    const result = await runMutationResult(async (token) => {
      const createInput: RoomTypeInput = {
        name: input.name,
        description: input.description,
        basePricePerNight: input.basePricePerNight,
        areaSqm: input.areaSqm,
        bedType: input.bedType,
        viewType: input.viewType,
        maxAdults: input.maxAdults,
        maxChildren: input.maxChildren,
        maxOccupancy: input.maxOccupancy,
        allowsPets: input.allowsPets,
      };
      const roomType = roomTypeId === null
        ? await createRoomTypeRequest(token, createInput)
        : await updateRoomTypeRequest(token, roomTypeId, input);

      savedRoomType = roomType;
      await setRoomTypeAmenityGroupsRequest(token, roomType.id, groupIds);
      return roomType;
    }, roomTypeId === null ? "Đã tạo hạng phòng và tiện nghi." : "Đã cập nhật hạng phòng và tiện nghi.");

    if (!result && savedRoomType) {
      setRetryKey((current) => current + 1);
    }

    return {
      success: result !== null,
      roomType: result ?? savedRoomType,
    };
  }

  return {
    roomTypes: includeInactive ? roomTypes : roomTypes.filter((roomType) => roomType.isActive),
    amenityGroups,
    includeInactive,
    setIncludeInactive,
    isLoading,
    isSaving,
    retry: () => setRetryKey((current) => current + 1),
    saveRoomTypeAndAmenities,
    deactivateRoomType: (id: number) =>
      runMutation(
        (token) => deactivateRoomTypeRequest(token, id),
        "Đã ngừng kinh doanh hạng phòng.",
      ),
  };
}
