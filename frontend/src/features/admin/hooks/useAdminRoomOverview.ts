"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import { getRooms } from "../services/roomsService";
import type { ManagedRoom } from "../types";

export default function useAdminRoomOverview() {
  const router = useRouter();
  const [rooms, setRooms] = useState<ManagedRoom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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
        const roomList = await getRooms(token);
        if (isCurrent) setRooms(roomList);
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
          error instanceof ApiError ? error.message : "Không thể tải tình trạng phòng.",
        );
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadRooms();
    return () => {
      isCurrent = false;
    };
  }, [retryKey, router]);

  return {
    rooms,
    isLoading,
    errorMessage,
    retry: () => setRetryKey((current) => current + 1),
  };
}
