import { ApiError, apiClient } from "@/shared/lib/apiClient";
import type { AmenityInput, ManagedAmenity } from "../types";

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
