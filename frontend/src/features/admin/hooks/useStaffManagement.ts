"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import {
  createStaffAccount as createStaffAccountRequest,
  getStaffAccounts,
} from "../services/staffService";
import type { CreateStaffInput, ManagedStaffAccount } from "../types";

export default function useStaffManagement() {
  const router = useRouter();
  const [staff, setStaff] = useState<ManagedStaffAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadStaff() {
      setIsLoading(true);
      setErrorMessage("");
      const token = getAuthSessionToken();
      if (!token) {
        router.replace("/dang-nhap");
        return;
      }

      try {
        const result = await getStaffAccounts(token);
        if (isCurrent) setStaff(result);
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
          error instanceof ApiError ? error.message : "Không thể tải danh sách nhân viên.",
        );
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadStaff();
    return () => {
      isCurrent = false;
    };
  }, [retryKey, router]);

  async function createStaffAccount(input: CreateStaffInput): Promise<boolean> {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return false;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await createStaffAccountRequest(token, input);
      setSuccessMessage("Đã tạo tài khoản lễ tân.");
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
        error instanceof ApiError
          ? error.message
          : "Không thể tạo tài khoản lễ tân.",
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  return {
    staff,
    isLoading,
    isSaving,
    errorMessage,
    successMessage,
    retry: () => setRetryKey((current) => current + 1),
    createStaffAccount,
  };
}
