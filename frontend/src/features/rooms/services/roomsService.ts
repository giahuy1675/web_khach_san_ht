import { ApiError, apiClient } from "@/shared/lib/apiClient";
import { roomRecords } from "../data/rooms";
import type { PublicRoomTypeDto, Room, RoomDto } from "../types";

function mapRoomDto(dto: RoomDto): Room {
  return {
    id: dto.roomId,
    name: dto.name,
    description: dto.description,
    maxGuests: dto.maxOccupancy,
    highlights: dto.highlights,
    hasDetailPage: true,
  };
}

function isRoomAmenity(value: unknown): value is PublicRoomTypeDto["amenities"][number] {
  if (typeof value !== "object" || value === null) return false;
  const amenity = value as Record<string, unknown>;
  return typeof amenity.id === "number"
    && typeof amenity.name === "string"
    && (typeof amenity.iconName === "string" || amenity.iconName === null);
}

function isPublicRoomTypeDto(value: unknown): value is PublicRoomTypeDto {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const roomType = value as Record<string, unknown>;
  return (
    typeof roomType.id === "number" &&
    typeof roomType.code === "string" &&
    (typeof roomType.legacyCode === "string" || roomType.legacyCode === null) &&
    typeof roomType.name === "string" &&
    typeof roomType.description === "string" &&
    typeof roomType.areaSqm === "number" &&
    typeof roomType.bedType === "string" &&
    typeof roomType.viewType === "string" &&
    typeof roomType.maxOccupancy === "number" &&
    Array.isArray(roomType.amenities) &&
    roomType.amenities.every(isRoomAmenity) &&
    Array.isArray(roomType.imageUrls) &&
    roomType.imageUrls.every((url: unknown) => typeof url === "string")
  );
}

function mapPublicRoomTypeDto(dto: PublicRoomTypeDto): Room {
  const staticContent = roomRecords.find((room) => room.roomId === dto.legacyCode);

  return {
    id: dto.legacyCode ?? dto.code,
    name: dto.name,
    description: dto.description,
    maxGuests: dto.maxOccupancy,
    highlights: [dto.viewType, dto.bedType, `${dto.areaSqm} m²`],
    gallery: dto.imageUrls,
    amenities: dto.amenities,
    hasDetailPage: Boolean(staticContent),
  };
}

export async function getRooms(): Promise<Room[]> {
  return roomRecords.map(mapRoomDto);
}

export async function getRoomsFromApi(): Promise<Room[]> {
  const payload = await apiClient.request("api/RoomTypes");

  if (!Array.isArray(payload) || !payload.every(isPublicRoomTypeDto)) {
    throw new ApiError("API trả về danh sách phòng không đúng định dạng.", 502);
  }

  return payload.map(mapPublicRoomTypeDto);
}
