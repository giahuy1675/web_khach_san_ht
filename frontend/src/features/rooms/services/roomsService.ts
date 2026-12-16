import { ApiError, apiClient } from "@/shared/lib/apiClient";
import { roomRecords } from "../data/rooms";
import type {
  PublicRoomTypeDto,
  Room,
  RoomAvailabilityDto,
  RoomDto,
  RoomSearchCriteria,
  RoomSearchResult,
} from "../types";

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
    typeof roomType.basePricePerNight === "number" &&
    typeof roomType.areaSqm === "number" &&
    typeof roomType.bedType === "string" &&
    typeof roomType.viewType === "string" &&
    typeof roomType.maxAdults === "number" &&
    typeof roomType.maxChildren === "number" &&
    typeof roomType.maxOccupancy === "number" &&
    typeof roomType.allowsPets === "boolean" &&
    typeof roomType.roomCount === "number" &&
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
    roomTypeId: dto.id,
    name: dto.name,
    description: dto.description,
    maxGuests: dto.maxOccupancy,
    highlights: [dto.viewType, dto.bedType, `${dto.areaSqm} m²`],
    gallery: dto.imageUrls,
    amenities: dto.amenities,
    hasDetailPage: Boolean(staticContent),
  };
}

function isRoomAvailabilityDto(value: unknown): value is RoomAvailabilityDto {
  if (typeof value !== "object" || value === null) return false;
  const result = value as Record<string, unknown>;
  return typeof result.roomTypeId === "number"
    && typeof result.name === "string"
    && typeof result.pricePerNight === "number"
    && typeof result.availableRooms === "number"
    && typeof result.nights === "number"
    && typeof result.totalPrice === "number";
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

export async function searchRoomsFromApi(
  criteria: RoomSearchCriteria,
): Promise<RoomSearchResult[]> {
  const guestsPerRoom = Math.ceil(criteria.adults / criteria.rooms);
  const childrenPerRoom = Math.ceil(criteria.children / criteria.rooms);
  const params = new URLSearchParams({
    checkInDate: criteria.checkInDate,
    checkOutDate: criteria.checkOutDate,
    adults: String(guestsPerRoom),
    children: String(childrenPerRoom),
    petsIncluded: String(criteria.petsIncluded),
  });
  const [rooms, payload] = await Promise.all([
    getRoomsFromApi(),
    apiClient.request(`api/Bookings/availability?${params.toString()}`),
  ]);

  if (!Array.isArray(payload) || !payload.every(isRoomAvailabilityDto)) {
    throw new ApiError("API trả về kết quả tìm phòng không đúng định dạng.", 502);
  }

  const roomsByTypeId = new Map(
    rooms.filter((room) => room.roomTypeId !== undefined)
      .map((room) => [room.roomTypeId, room]),
  );

  return payload
    .filter((result) => result.availableRooms >= criteria.rooms)
    .flatMap((result) => {
      const room = roomsByTypeId.get(result.roomTypeId);
      if (!room) return [];
      return [{
        roomTypeId: result.roomTypeId,
        room,
        checkInDate: criteria.checkInDate,
        checkOutDate: criteria.checkOutDate,
        pricePerNight: result.pricePerNight * criteria.rooms,
        totalPrice: result.totalPrice * criteria.rooms,
        nights: result.nights,
      }];
    });
}

export type CustomerBookingInput = {
  roomTypeId: number;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  petsIncluded: boolean;
  guestFullName: string;
  guestPhoneNumber: string;
  guestEmail: string | null;
  specialRequests: string | null;
};

export type CustomerBookingResult = {
  id: number;
  bookingCode: string;
  guestName: string;
  guestPhoneNumber: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  status: string;
  kiotVietOrderUuid: string | null;
  kiotVietOrderCode: string | null;
};

export async function createCustomerBooking(
  token: string | null,
  input: CustomerBookingInput,
): Promise<CustomerBookingResult> {
  const payload = await apiClient.request("api/Bookings", {
    method: "POST",
    body: input,
    ...(token ? { token } : {}),
  });

  if (
    typeof payload !== "object"
    || payload === null
    || typeof (payload as Record<string, unknown>).bookingCode !== "string"
  ) {
    throw new ApiError("API trả về thông tin đặt phòng không đúng định dạng.", 502);
  }

  const booking = payload as Record<string, unknown>;
  return {
    id: Number(booking.id),
    bookingCode: booking.bookingCode as string,
    guestName: String(booking.guestName ?? input.guestFullName),
    guestPhoneNumber: String(booking.guestPhoneNumber ?? input.guestPhoneNumber),
    checkInDate: String(booking.checkInDate ?? input.checkInDate),
    checkOutDate: String(booking.checkOutDate ?? input.checkOutDate),
    totalAmount: Number(booking.totalAmount ?? 0),
    status: String(booking.status ?? "Pending"),
    kiotVietOrderUuid:
      typeof booking.kiotVietOrderUuid === "string" ? booking.kiotVietOrderUuid : null,
    kiotVietOrderCode:
      typeof booking.kiotVietOrderCode === "string" ? booking.kiotVietOrderCode : null,
  };
}
