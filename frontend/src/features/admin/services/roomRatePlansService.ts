import { ApiError, apiClient } from "@/shared/lib/apiClient";
import type {
  AnnualRatePlan,
  AnnualRatePlanSummary,
  AnnualRatePlanYear,
  RoomRateSeasonInput,
} from "../types";

const planStatuses = new Set(["Draft", "Published", "Archived"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDateRange(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return typeof value.startDate === "string" && typeof value.endDate === "string";
}

function isRoomTypeRate(value: unknown): boolean {
  return (
    isRecord(value)
    && typeof value.roomTypeId === "number"
    && typeof value.pricePerNight === "number"
  );
}

function isSeason(value: unknown): boolean {
  return (
    isRecord(value)
    && typeof value.id === "number"
    && typeof value.name === "string"
    && Array.isArray(value.dateRanges)
    && value.dateRanges.every(isDateRange)
    && Array.isArray(value.roomTypeRates)
    && value.roomTypeRates.every(isRoomTypeRate)
  );
}

function isAnnualRatePlan(value: unknown): value is AnnualRatePlan {
  return (
    isRecord(value)
    && typeof value.id === "number"
    && typeof value.year === "number"
    && typeof value.version === "number"
    && typeof value.status === "string"
    && planStatuses.has(value.status)
    && (typeof value.publishedAt === "string" || value.publishedAt === null)
    && Array.isArray(value.seasons)
    && value.seasons.every(isSeason)
  );
}

function isAnnualRatePlanSummary(value: unknown): value is AnnualRatePlanSummary {
  return (
    isRecord(value)
    && typeof value.year === "number"
    && (typeof value.publishedVersion === "number" || value.publishedVersion === null)
    && (typeof value.draftVersion === "number" || value.draftVersion === null)
    && typeof value.lastModified === "string"
  );
}

function isAnnualRatePlanYear(value: unknown): value is AnnualRatePlanYear {
  return (
    isRecord(value)
    && typeof value.year === "number"
    && (value.publishedPlan === null || isAnnualRatePlan(value.publishedPlan))
    && (value.draftPlan === null || isAnnualRatePlan(value.draftPlan))
  );
}

function mapPlanResponse(payload: unknown): AnnualRatePlan {
  if (!isAnnualRatePlan(payload)) {
    throw new ApiError("API trả về lịch giá phòng không đúng định dạng.", 502);
  }
  return payload;
}

export async function getAnnualRatePlanSummaries(
  token: string,
): Promise<AnnualRatePlanSummary[]> {
  const payload = await apiClient.request("api/RoomRatePlans", { token });
  if (!Array.isArray(payload) || !payload.every(isAnnualRatePlanSummary)) {
    throw new ApiError("API trả về danh sách lịch giá không đúng định dạng.", 502);
  }
  return payload;
}

export async function getAnnualRatePlan(
  token: string,
  year: number,
): Promise<AnnualRatePlanYear> {
  const payload = await apiClient.request(`api/RoomRatePlans/${year}`, { token });
  if (!isAnnualRatePlanYear(payload)) {
    throw new ApiError("API trả về lịch giá theo năm không đúng định dạng.", 502);
  }
  return payload;
}

export async function saveAnnualRatePlanDraft(
  token: string,
  year: number,
  seasons: RoomRateSeasonInput[],
): Promise<AnnualRatePlan> {
  const payload = await apiClient.request(`api/RoomRatePlans/${year}/draft`, {
    method: "PUT",
    body: { seasons },
    token,
  });
  return mapPlanResponse(payload);
}

export async function publishAnnualRatePlan(
  token: string,
  year: number,
): Promise<AnnualRatePlan> {
  const payload = await apiClient.request(`api/RoomRatePlans/${year}/draft/publish`, {
    method: "POST",
    token,
  });
  return mapPlanResponse(payload);
}
