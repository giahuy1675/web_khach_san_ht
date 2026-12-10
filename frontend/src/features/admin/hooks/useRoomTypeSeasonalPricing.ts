"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, getApiErrorMessage } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import { getAnnualRatePlan, getAnnualRatePlanSummaries } from "../services/roomRatePlansService";
import type { AnnualRatePlan } from "../types";

export default function useRoomTypeSeasonalPricing() {
  const router = useRouter();
  const [years, setYears] = useState<number[]>([]);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [planResult, setPlanResult] = useState<{
    year: number;
    plan: AnnualRatePlan | null;
    error: string | null;
  } | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [isLoadingYears, setIsLoadingYears] = useState(true);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadYears() {
      setIsLoadingYears(true);
      setSummaryError(null);
      const token = getAuthSessionToken();
      if (!token) {
        router.replace("/dang-nhap");
        return;
      }

      try {
        const summaries = await getAnnualRatePlanSummaries(token);
        if (!active) return;

        const publishedYears = summaries
          .filter((summary) => summary.publishedVersion !== null)
          .map((summary) => summary.year)
          .sort((first, second) => second - first);
        const currentYear = new Date().getFullYear();
        const defaultYear = publishedYears.includes(currentYear)
          ? currentYear
          : publishedYears.includes(currentYear + 1)
            ? currentYear + 1
            : publishedYears[0] ?? null;

        setYears(publishedYears);
        setSelectedYear((current) =>
          current !== null && publishedYears.includes(current) ? current : defaultYear,
        );
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          clearAuthSession();
          router.replace("/dang-nhap");
          return;
        }
        if (error instanceof ApiError && error.status === 403) {
          router.replace("/");
          return;
        }
        setSummaryError(
          error instanceof ApiError
            ? getApiErrorMessage(error)
            : "Không thể tải các năm có lịch giá đã kích hoạt.",
        );
      } finally {
        if (active) setIsLoadingYears(false);
      }
    }

    void loadYears();
    return () => {
      active = false;
    };
  }, [retryKey, router]);

  useEffect(() => {
    if (selectedYear === null || !years.includes(selectedYear)) return;
    const yearToLoad = selectedYear;
    let active = true;

    async function loadPlan() {
      const token = getAuthSessionToken();
      if (!token) {
        router.replace("/dang-nhap");
        return;
      }

      try {
        const result = await getAnnualRatePlan(token, yearToLoad);
        if (active) {
          setPlanResult({
            year: yearToLoad,
            plan: result.publishedPlan,
            error: null,
          });
        }
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          clearAuthSession();
          router.replace("/dang-nhap");
          return;
        }
        if (error instanceof ApiError && error.status === 403) {
          router.replace("/");
          return;
        }
        setPlanResult({
          year: yearToLoad,
          plan: null,
          error: error instanceof ApiError
            ? getApiErrorMessage(error)
            : "Không thể tải lịch giá đã kích hoạt.",
        });
      }
    }

    void loadPlan();
    return () => {
      active = false;
    };
  }, [router, selectedYear, years]);

  const planForSelectedYear = planResult?.year === selectedYear ? planResult : null;

  return {
    years,
    selectedYear,
    setSelectedYear,
    plan: planForSelectedYear?.plan ?? null,
    error: summaryError ?? planForSelectedYear?.error ?? null,
    isLoading: isLoadingYears
      || (selectedYear !== null && years.includes(selectedYear) && planForSelectedYear === null),
    retry: () => setRetryKey((current) => current + 1),
  };
}
