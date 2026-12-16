"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, getApiErrorMessage } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import useAppNotification from "@/shared/hooks/useAppNotification";
import {
  activateKiotVietIntegration as activateRequest,
  createKiotVietIntegration as createRequest,
  deleteKiotVietIntegration as deleteRequest,
  getKiotVietIntegrations,
  getKiotVietRoomClasses as getRoomClassesRequest,
  saveKiotVietRoomMappings as saveRoomMappingsRequest,
  testKiotVietCredentials as testCredentialsRequest,
  testKiotVietIntegration as testSavedRequest,
  updateKiotVietIntegration as updateRequest,
} from "../services/kiotVietService";
import type {
  CreateKiotVietIntegrationInput,
  KiotVietConnectionTestResult,
  KiotVietIntegration,
  KiotVietRoomMappingOverview,
  SaveKiotVietRoomMappingItem,
  UpdateKiotVietIntegrationInput,
} from "../types";

export default function useKiotVietIntegrations() {
  const router = useRouter();
  const notification = useAppNotification();
  const [items, setItems] = useState<KiotVietIntegration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [testingId, setTestingId] = useState<number | null>(null);
  const [roomMappingOverview, setRoomMappingOverview] = useState<KiotVietRoomMappingOverview | null>(null);
  const [isLoadingMappings, setIsLoadingMappings] = useState(false);
  const [isSavingMappings, setIsSavingMappings] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const handleAuthError = useCallback(
    (error: unknown): boolean => {
      if (error instanceof ApiError && error.status === 401) {
        clearAuthSession();
        router.replace("/dang-nhap");
        return true;
      }
      if (error instanceof ApiError && error.status === 403) {
        router.replace("/");
        return true;
      }
      return false;
    },
    [router],
  );

  const requireToken = useCallback((): string | null => {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return null;
    }
    return token;
  }, [router]);

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      setIsLoading(true);
      const token = requireToken();
      if (!token) return;

      try {
        const result = await getKiotVietIntegrations(token);
        if (isCurrent) setItems(result);
      } catch (error) {
        if (!isCurrent || handleAuthError(error)) return;
        notification.error(
          error instanceof ApiError
            ? getApiErrorMessage(error)
            : "Không thể tải danh sách kết nối KiotViet.",
        );
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void load();
    return () => {
      isCurrent = false;
    };
  }, [handleAuthError, notification, requireToken, retryKey]);

  async function createIntegration(input: CreateKiotVietIntegrationInput): Promise<boolean> {
    const token = requireToken();
    if (!token) return false;

    setIsSaving(true);
    try {
      await createRequest(token, input);
      notification.success("Đã lưu cấu hình kết nối KiotViet.");
      setRetryKey((k) => k + 1);
      return true;
    } catch (error) {
      if (!handleAuthError(error)) {
        notification.error(
          error instanceof ApiError
            ? getApiErrorMessage(error)
            : "Không thể lưu cấu hình KiotViet.",
        );
      }
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function updateIntegration(id: number, input: UpdateKiotVietIntegrationInput): Promise<boolean> {
    const token = requireToken();
    if (!token) return false;

    setIsSaving(true);
    try {
      await updateRequest(token, id, input);
      notification.success("Đã cập nhật cấu hình kết nối KiotViet.");
      setRetryKey((k) => k + 1);
      return true;
    } catch (error) {
      if (!handleAuthError(error)) {
        notification.error(
          error instanceof ApiError
            ? getApiErrorMessage(error)
            : "Không thể cập nhật cấu hình KiotViet.",
        );
      }
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function activateIntegration(id: number): Promise<void> {
    const token = requireToken();
    if (!token) return;

    setIsSaving(true);
    try {
      await activateRequest(token, id);
      notification.success("Đã chuyển sang gian hàng KiotViet này.");
      setRetryKey((k) => k + 1);
    } catch (error) {
      if (!handleAuthError(error)) {
        notification.error(
          error instanceof ApiError
            ? getApiErrorMessage(error)
            : "Không thể kích hoạt kết nối KiotViet.",
        );
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteIntegration(id: number): Promise<void> {
    const token = requireToken();
    if (!token) return;

    setIsSaving(true);
    try {
      await deleteRequest(token, id);
      notification.success("Đã xóa cấu hình kết nối KiotViet.");
      setRetryKey((k) => k + 1);
    } catch (error) {
      if (!handleAuthError(error)) {
        notification.error(
          error instanceof ApiError
            ? getApiErrorMessage(error)
            : "Không thể xóa cấu hình KiotViet.",
        );
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function testSavedIntegration(id: number): Promise<KiotVietConnectionTestResult | null> {
    const token = requireToken();
    if (!token) return null;

    setTestingId(id);
    try {
      const response = await testSavedRequest(token, id);
      if (response.result.isSuccess) {
        notification.success(response.result.message);
      } else {
        notification.error(response.result.message);
      }
      setRetryKey((k) => k + 1);
      return response.result;
    } catch (error) {
      if (!handleAuthError(error)) {
        notification.error(
          error instanceof ApiError
            ? getApiErrorMessage(error)
            : "Không thể kiểm tra kết nối KiotViet.",
        );
      }
      return null;
    } finally {
      setTestingId(null);
    }
  }

  async function testCredentials(
    baseUrl: string | null,
    publicApiKey: string,
  ): Promise<KiotVietConnectionTestResult | null> {
    const token = requireToken();
    if (!token) return null;

    try {
      return await testCredentialsRequest(token, { baseUrl, publicApiKey });
    } catch (error) {
      if (!handleAuthError(error)) {
        notification.error(
          error instanceof ApiError
            ? getApiErrorMessage(error)
            : "Không thể kiểm tra thông tin kết nối.",
        );
      }
      return null;
    }
  }

  const loadRoomClasses = useCallback(
    async (integrationConfigId: number): Promise<KiotVietRoomMappingOverview | null> => {
      const token = requireToken();
      if (!token) return null;

      setIsLoadingMappings(true);
      try {
        const overview = await getRoomClassesRequest(token, integrationConfigId);
        setRoomMappingOverview(overview);
        if (!overview.isRemoteSuccess) {
          notification.warning(overview.message);
        }
        return overview;
      } catch (error) {
        if (!handleAuthError(error)) {
          notification.error(
            error instanceof ApiError
              ? getApiErrorMessage(error)
              : "Không thể tải danh sách hạng phòng từ KiotViet.",
          );
        }
        return null;
      } finally {
        setIsLoadingMappings(false);
      }
    },
    [handleAuthError, notification, requireToken],
  );

  async function saveRoomMappings(
    integrationConfigId: number,
    mappings: SaveKiotVietRoomMappingItem[],
  ): Promise<boolean> {
    const token = requireToken();
    if (!token) return false;

    setIsSavingMappings(true);
    try {
      const updated = await saveRoomMappingsRequest(token, integrationConfigId, mappings);
      setRoomMappingOverview((current) =>
        current && current.integrationConfigId === integrationConfigId
          ? { ...current, mappings: updated }
          : current,
      );
      notification.success("Đã lưu ánh xạ hạng phòng KiotViet.");
      return true;
    } catch (error) {
      if (!handleAuthError(error)) {
        notification.error(
          error instanceof ApiError
            ? getApiErrorMessage(error)
            : "Không thể lưu ánh xạ hạng phòng.",
        );
      }
      return false;
    } finally {
      setIsSavingMappings(false);
    }
  }

  return {
    items,
    isLoading,
    isSaving,
    testingId,
    roomMappingOverview,
    isLoadingMappings,
    isSavingMappings,
    retry: () => setRetryKey((k) => k + 1),
    createIntegration,
    updateIntegration,
    activateIntegration,
    deleteIntegration,
    testSavedIntegration,
    testCredentials,
    loadRoomClasses,
    saveRoomMappings,
  };
}
