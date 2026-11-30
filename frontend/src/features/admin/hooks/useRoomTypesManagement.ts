"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import { getManagedRoomTypes } from "../services/roomTypesService";
import type { ManagedRoomType } from "../types";

export default function useRoomTypesManagement() {
  const router = useRouter();
  const [roomTypes, setRoomTypes] = useState<ManagedRoomType[]>([]);
  const [includeInactive, setIncludeInactive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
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
        const result = await getManagedRoomTypes(token, includeInactive);
        if (isCurrent) setRoomTypes(result);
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

  return {
    roomTypes,
    includeInactive,
    setIncludeInactive,
    isLoading,
    errorMessage,
    retry: () => setRetryKey((current) => current + 1),
  };
}
