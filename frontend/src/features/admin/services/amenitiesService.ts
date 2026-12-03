import { ApiError, apiClient } from "@/shared/lib/apiClient";
import type { AmenityGroupInput, AmenityInput, ManagedAmenity, ManagedAmenityGroup } from "../types";

export function isManagedAmenity(value: unknown): value is ManagedAmenity {
  if (typeof value !== "object" || value === null) return false;

  const amenity = value as Record<string, unknown>;
  return (
    typeof amenity.id === "number"
    && typeof amenity.category === "string"
    && typeof amenity.name === "string"
    && (typeof amenity.iconName === "string" || amenity.iconName === null)
  );
}

function mapAmenityResponse(payload: unknown): ManagedAmenity {
  if (!isManagedAmenity(payload)) {
    throw new ApiError("API trả về tiện nghi không đúng định dạng.", 502);
  }

  return payload;
}

export async function getAmenities(token: string): Promise<ManagedAmenity[]> {
  const payload = await apiClient.request("api/Amenities", { token });

  if (!Array.isArray(payload) || !payload.every(isManagedAmenity)) {
    throw new ApiError("API trả về danh sách tiện nghi không đúng định dạng.", 502);
  }

  return payload;
}

export async function createAmenity(
  token: string,
  input: AmenityInput,
): Promise<ManagedAmenity> {
  const payload = await apiClient.request("api/Amenities", {
    method: "POST",
    body: input,
    token,
  });

  return mapAmenityResponse(payload);
}

export async function updateAmenity(
  token: string,
  id: number,
  input: AmenityInput,
): Promise<ManagedAmenity> {
  const payload = await apiClient.request(`api/Amenities/${id}`, {
    method: "PUT",
    body: input,
    token,
  });

  return mapAmenityResponse(payload);
}

export async function deleteAmenity(token: string, id: number): Promise<void> {
  await apiClient.request(`api/Amenities/${id}`, {
    method: "DELETE",
    token,
  });
}

export async function renameAmenityGroup(
  token: string,
  category: string,
  newCategory: string,
): Promise<void> {
  await apiClient.request("api/Amenities/groups", {
    method: "PUT",
    body: { category, newCategory },
    token,
  });
}

export async function deleteAmenityGroup(token: string, id: number): Promise<void> {
  await apiClient.request(`api/Amenities/groups/${id}`, {
    method: "DELETE",
    token,
  });
}

function isAmenityGroup(value: unknown): value is ManagedAmenityGroup {
  if (typeof value !== "object" || value === null) return false;
  const group = value as Record<string, unknown>;
  return typeof group.id === "number"
    && typeof group.name === "string"
    && (typeof group.iconName === "string" || group.iconName === null)
    && (typeof group.roomTypeId === "number" || group.roomTypeId === null)
    && Array.isArray(group.amenities)
    && group.amenities.every(isManagedAmenity);
}

export async function getAmenityGroups(token: string): Promise<ManagedAmenityGroup[]> {
  const payload = await apiClient.request("api/Amenities/groups", { token });
  if (!Array.isArray(payload) || !payload.every(isAmenityGroup)) {
    throw new ApiError("API trả về nhóm tiện nghi không đúng định dạng.", 502);
  }
  return payload;
}

export async function saveAmenityGroup(
  token: string,
  id: number | null,
  input: AmenityGroupInput,
): Promise<ManagedAmenityGroup> {
  const payload = await apiClient.request(
    id === null ? "api/Amenities/groups" : `api/Amenities/groups/${id}`,
    { token, method: id === null ? "POST" : "PUT", body: input },
  );
  if (!isAmenityGroup(payload)) {
    throw new ApiError("API trả về nhóm tiện nghi không đúng định dạng.", 502);
  }
  return payload;
}
