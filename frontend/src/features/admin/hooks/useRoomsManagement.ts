"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import useAppNotification from "@/shared/hooks/useAppNotification";
import { getManagedRoomTypes } from "../services/roomTypesService";
import {
  changeRoomStatus as changeRoomStatusRequest,
  createRoom as createRoomRequest,
  deleteRoom as deleteRoomRequest,
  getRooms,
  updateRoom as updateRoomRequest,
} from "../services/roomsService";
import type { ManagedRoom, ManagedRoomType, RoomInput, RoomStatus } from "../types";

export default function useRoomsManagement() {
  const router = useRouter();
  const notification = useAppNotification();
  const [rooms, setRooms] = useState<ManagedRoom[]>([]);
  const [roomTypes, setRoomTypes] = useState<ManagedRoomType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadRooms() {
      setIsLoading(true);
      setErrorMessage("");
      const token = getAuthSessionToken();

      if (!token) {
        router.replace("/dang-nhap");
        return;
      }

      try {
        const [roomList, roomTypeList] = await Promise.all([
          getRooms(token),
          getManagedRoomTypes(token, false),
        ]);
        if (isCurrent) {
          setRooms(roomList);
          setRoomTypes(roomTypeList);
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
          error instanceof ApiError ? error.message : "Không thể tải dữ liệu phòng.";
        setErrorMessage(message);
        notification.error(message);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadRooms();
    return () => {
      isCurrent = false;
    };
  }, [notification, retryKey, router]);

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
          ? "Không thể thực hiện do xung đột dữ liệu. Kiểm tra số phòng trùng, lịch sử đặt hoặc khách đang lưu trú."
          : error instanceof ApiError
            ? error.message
            : "Không thể lưu thay đổi phòng.",
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  return {
    rooms,
    roomTypes,
    isLoading,
    isSaving,
    errorMessage,
    retry: () => setRetryKey((current) => current + 1),
    createRoom: (input: RoomInput) =>
      runMutation((token) => createRoomRequest(token, input), "Đã thêm phòng."),
    updateRoom: (id: number, input: RoomInput) =>
      runMutation((token) => updateRoomRequest(token, id, input), "Đã cập nhật phòng."),
    changeRoomStatus: (id: number, status: RoomStatus) =>
      runMutation(
        (token) => changeRoomStatusRequest(token, id, status),
        "Đã cập nhật trạng thái phòng.",
      ),
    deleteRoom: (id: number) =>
      runMutation((token) => deleteRoomRequest(token, id), "Đã xóa phòng."),
  };
}
