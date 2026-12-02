"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, getApiErrorMessage } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import useAppNotification from "@/shared/hooks/useAppNotification";
import { getManagedRoomTypes } from "../services/roomTypesService";
import {
  getAnnualRatePlan,
  getAnnualRatePlanSummaries,
  publishAnnualRatePlan,
  saveAnnualRatePlanDraft,
} from "../services/roomRatePlansService";
import type {
  AnnualRatePlan,
  AnnualRatePlanSummary,
  AnnualRatePlanYear,
  ManagedRoomType,
  RoomRateSeasonInput,
} from "../types";

export default function useSeasonalPricingManagement() {
  const router = useRouter();
  const notification = useAppNotification();
  const [year, setYear] = useState(new Date().getFullYear() + 1);
  const [ratePlan, setRatePlan] = useState<AnnualRatePlanYear | null>(null);
  const [summaries, setSummaries] = useState<AnnualRatePlanSummary[]>([]);
  const [roomTypes, setRoomTypes] = useState<ManagedRoomType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadRatePlans() {
      setIsLoading(true);
      const token = getAuthSessionToken();
      if (!token) {
        router.replace("/dang-nhap");
        return;
      }

      try {
        const [yearPlan, planSummaries, activeRoomTypes] = await Promise.all([
          getAnnualRatePlan(token, year),
          getAnnualRatePlanSummaries(token),
          getManagedRoomTypes(token, false),
        ]);
        if (isCurrent) {
          setRatePlan(yearPlan);
          setSummaries(planSummaries);
          setRoomTypes(activeRoomTypes.filter((roomType) => roomType.isActive));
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
            ? getApiErrorMessage(error)
            : "Không thể tải lịch giá theo mùa.",
        );
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadRatePlans();
    return () => {
      isCurrent = false;
    };
  }, [notification, retryKey, router, year]);

  async function runRatePlanMutation(
    action: (token: string) => Promise<AnnualRatePlan>,
    successText: string,
  ): Promise<boolean> {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return false;
    }

    setIsSaving(true);
    try {
      await action(token);
      notification.success(successText);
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
        error instanceof ApiError
          ? getApiErrorMessage(error)
          : "Không thể lưu lịch giá theo mùa.",
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  return {
    year,
    setYear,
    ratePlan,
    summaries,
    roomTypes,
    isLoading,
    isSaving,
    retry: () => setRetryKey((current) => current + 1),
    saveDraft: (seasons: RoomRateSeasonInput[]) =>
      runRatePlanMutation(
        (token) => saveAnnualRatePlanDraft(token, year, seasons),
        `Đã lưu bản nháp giá cho năm ${year}.`,
      ),
    publishDraft: () =>
      runRatePlanMutation(
        (token) => publishAnnualRatePlan(token, year),
        `Đã kích hoạt lịch giá năm ${year}.`,
      ),
  };
}
