import { ApiError, apiClient } from "@/shared/lib/apiClient";
import { isManagedAmenity } from "./amenitiesService";
import type {
  ManagedAmenity,
  ManagedRoomType,
  RoomTypeInput,
  RoomTypeUpdateInput,
} from "../types";

function isManagedRoomType(value: unknown): value is ManagedRoomType {
  if (typeof value !== "object" || value === null) return false;

  const roomType = value as Record<string, unknown>;
  return (
    typeof roomType.id === "number"
    && typeof roomType.code === "string"
    && typeof roomType.name === "string"
    && typeof roomType.description === "string"
    && typeof roomType.basePricePerNight === "number"
    && typeof roomType.areaSqm === "number"
    && typeof roomType.bedType === "string"
    && typeof roomType.viewType === "string"
    && typeof roomType.maxAdults === "number"
    && typeof roomType.maxChildren === "number"
    && typeof roomType.maxOccupancy === "number"
    && typeof roomType.allowsPets === "boolean"
    && typeof roomType.roomCount === "number"
    && typeof roomType.isActive === "boolean"
    && Array.isArray(roomType.amenities)
    && roomType.amenities.every(isManagedAmenity)
    && Array.isArray(roomType.amenityGroupIds)
    && roomType.amenityGroupIds.every((id: unknown) => typeof id === "number")
  );
}

function mapRoomTypeResponse(payload: unknown): ManagedRoomType {
  if (!isManagedRoomType(payload)) {
    throw new ApiError("API trả về hạng phòng không đúng định dạng.", 502);
  }

  return payload;
}

function mapRoomTypesResponse(payload: unknown): ManagedRoomType[] {
  if (!Array.isArray(payload) || !payload.every(isManagedRoomType)) {
    throw new ApiError("API trả về danh sách hạng phòng không đúng định dạng.", 502);
  }

  return payload;
}

export async function getManagedRoomTypes(
  token: string,
  includeInactive: boolean,
): Promise<ManagedRoomType[]> {
  const payload = await apiClient.request(
    `api/RoomTypes/manage?includeInactive=${includeInactive}`,
    { token },
  );

  return mapRoomTypesResponse(payload);
}

export async function createRoomType(
  token: string,
  input: RoomTypeInput,
): Promise<ManagedRoomType> {
  const payload = await apiClient.request("api/RoomTypes", {
    method: "POST",
    body: input,
    token,
  });

  return mapRoomTypeResponse(payload);
}

export async function updateRoomType(
  token: string,
  id: number,
  input: RoomTypeUpdateInput,
): Promise<ManagedRoomType> {
  const payload = await apiClient.request(`api/RoomTypes/${id}`, {
    method: "PUT",
    body: input,
    token,
  });

  return mapRoomTypeResponse(payload);
}

export async function deactivateRoomType(token: string, id: number): Promise<void> {
  await apiClient.request(`api/RoomTypes/${id}`, {
    method: "DELETE",
    token,
  });
}

export async function setRoomTypeAmenities(
  token: string,
  id: number,
  amenityIds: number[],
): Promise<ManagedAmenity[]> {
  const payload = await apiClient.request(`api/RoomTypes/${id}/amenities`, {
    method: "PUT",
    body: { amenityIds },
    token,
  });

  if (!Array.isArray(payload) || !payload.every(isManagedAmenity)) {
    throw new ApiError("API trả về danh sách tiện nghi không đúng định dạng.", 502);
  }

  return payload;
}

export async function setRoomTypeAmenityGroups(
  token: string,
  id: number,
  groupIds: number[],
): Promise<void> {
  await apiClient.request(`api/RoomTypes/${id}/amenity-groups`, {
    method: "PUT",
    body: { groupIds },
    token,
  });
}
