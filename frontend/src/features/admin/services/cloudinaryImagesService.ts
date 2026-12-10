import { ApiError, apiClient } from "@/shared/lib/apiClient";

export type ImageOwnerType = "HotelGallery" | "RoomType" | "Room";

export type ManagedCloudinaryImage = {
  id: number;
  ownerType: ImageOwnerType;
  ownerId: number | null;
  publicId: string;
  secureUrl: string;
  altText: string | null;
  displayOrder: number;
};

function isManagedCloudinaryImage(value: unknown): value is ManagedCloudinaryImage {
  if (typeof value !== "object" || value === null) return false;
  const image = value as Record<string, unknown>;
  return (
    typeof image.id === "number"
    && (image.ownerType === "HotelGallery" || image.ownerType === "RoomType" || image.ownerType === "Room")
    && (typeof image.ownerId === "number" || image.ownerId === null)
    && typeof image.publicId === "string"
    && typeof image.secureUrl === "string"
    && (typeof image.altText === "string" || image.altText === null)
    && typeof image.displayOrder === "number"
  );
}

export async function getManagedCloudinaryImages(
  token: string,
  ownerType: ImageOwnerType,
  ownerId: number | null,
): Promise<ManagedCloudinaryImage[]> {
  const params = new URLSearchParams({ ownerType });
  if (ownerId !== null) params.set("ownerId", String(ownerId));
  const payload = await apiClient.request(`api/HotelImages?${params}`, { token });

  if (!Array.isArray(payload) || !payload.every(isManagedCloudinaryImage)) {
    throw new ApiError("API trả về danh sách ảnh không đúng định dạng.", 502);
  }

  return payload;
}

export async function uploadCloudinaryImage(
  token: string,
  ownerType: ImageOwnerType,
  ownerId: number | null,
  file: File,
  altText: string,
): Promise<ManagedCloudinaryImage> {
  const form = new FormData();
  form.set("OwnerType", ownerType);
  if (ownerId !== null) form.set("OwnerId", String(ownerId));
  form.set("File", file);
  form.set("AltText", altText);

  const payload = await apiClient.request("api/HotelImages", {
    method: "POST",
    body: form,
    token,
  });

  if (!isManagedCloudinaryImage(payload)) {
    throw new ApiError("API trả về thông tin ảnh không đúng định dạng.", 502);
  }

  return payload;
}

export async function deleteCloudinaryImage(token: string, id: number): Promise<void> {
  await apiClient.request(`api/HotelImages/${id}`, {
    method: "DELETE",
    token,
  });
}

export async function setPrimaryCloudinaryImage(
  token: string,
  id: number,
): Promise<ManagedCloudinaryImage> {
  const payload = await apiClient.request(`api/HotelImages/${id}/primary`, {
    method: "PUT",
    token,
  });

  if (!isManagedCloudinaryImage(payload)) {
    throw new ApiError("API trả về thông tin ảnh chính không đúng định dạng.", 502);
  }

  return payload;
}

export async function replaceCloudinaryImage(
  token: string,
  id: number,
  file: File,
): Promise<ManagedCloudinaryImage> {
  const form = new FormData();
  form.set("File", file);

  const payload = await apiClient.request(`api/HotelImages/${id}/replace`, {
    method: "PUT",
    body: form,
    token,
  });

  if (!isManagedCloudinaryImage(payload)) {
    throw new ApiError("API trả về thông tin ảnh đã thay thế không đúng định dạng.", 502);
  }

  return payload;
}
