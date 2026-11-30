import { ApiError, apiClient } from "@/shared/lib/apiClient";
import type { ManagedRoomType } from "../types";

function isManagedRoomType(value: unknown): value is ManagedRoomType {
  if (typeof value !== "object" || value === null) return false;

  const roomType = value as Record<string, unknown>;
  return (
    typeof roomType.id === "number"
    && typeof roomType.code === "string"
    && typeof roomType.name === "string"
    && typeof roomType.basePricePerNight === "number"
    && typeof roomType.areaSqm === "number"
    && typeof roomType.roomCount === "number"
    && typeof roomType.isActive === "boolean"
  );
}

export async function getManagedRoomTypes(
  token: string,
  includeInactive: boolean,
): Promise<ManagedRoomType[]> {
  const payload = await apiClient.request(
    `api/RoomTypes/manage?includeInactive=${includeInactive}`,
    { token },
  );

  if (!Array.isArray(payload) || !payload.every(isManagedRoomType)) {
    throw new ApiError("API trả về danh sách hạng phòng không đúng định dạng.", 502);
  }

  return payload;
}
