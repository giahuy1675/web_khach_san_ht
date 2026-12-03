import { ApiError, apiClient } from "@/shared/lib/apiClient";

export type HotelGalleryImage = {
  id: number;
  secureUrl: string;
  altText: string | null;
  displayOrder: number;
};

function isHotelGalleryImage(value: unknown): value is HotelGalleryImage {
  if (typeof value !== "object" || value === null) return false;
  const image = value as Record<string, unknown>;
  return (
    typeof image.id === "number"
    && typeof image.secureUrl === "string"
    && (typeof image.altText === "string" || image.altText === null)
    && typeof image.displayOrder === "number"
  );
}

export async function getHotelGalleryImages(): Promise<HotelGalleryImage[]> {
  const payload = await apiClient.request("api/HotelImages/gallery");
  if (!Array.isArray(payload) || !payload.every(isHotelGalleryImage)) {
    throw new ApiError("API trả về thư viện ảnh không đúng định dạng.", 502);
  }
  return payload;
}
