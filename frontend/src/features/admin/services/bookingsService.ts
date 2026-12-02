import { ApiError, apiClient } from "@/shared/lib/apiClient";
import type {
  BookingStatus,
  AvailableRoomType,
  CreateBookingInput,
  NightlyRate,
  PriceBreakdown,
  ManagedBooking,
  ManagedBookingRoom,
  ManagedRoom,
  RoomAvailabilitySearch,
  StaffBookingsPage,
  StaffBookingsQuery,
} from "../types";
import { isManagedRoom } from "./roomsService";

const bookingStatuses = new Set<string>([
  "Pending",
  "Confirmed",
  "CheckedIn",
  "CheckedOut",
  "Cancelled",
]);

type BookingRoomResponse = Omit<ManagedBookingRoom, "nightlyRates" | "priceBreakdown"> &
  Partial<Pick<ManagedBookingRoom, "nightlyRates" | "priceBreakdown">>;

type BookingResponse = Omit<ManagedBooking, "checkedInAt" | "checkedOutAt" | "rooms"> &
  Partial<Pick<ManagedBooking, "checkedInAt" | "checkedOutAt">> & {
    rooms: BookingRoomResponse[];
  };

type AvailableRoomTypeResponse = Omit<
  AvailableRoomType,
  "nights" | "totalPrice" | "priceBreakdown"
> & Partial<Pick<AvailableRoomType, "nights" | "totalPrice" | "priceBreakdown">>;

function isPriceBreakdown(value: unknown): value is PriceBreakdown {
  if (typeof value !== "object" || value === null) return false;

  const breakdown = value as Record<string, unknown>;
  return (
    typeof breakdown.seasonName === "string"
    && typeof breakdown.nights === "number"
    && Number.isInteger(breakdown.nights)
    && breakdown.nights > 0
    && typeof breakdown.pricePerNight === "number"
    && Number.isFinite(breakdown.pricePerNight)
    && breakdown.pricePerNight >= 0
    && typeof breakdown.totalPrice === "number"
    && Number.isFinite(breakdown.totalPrice)
    && breakdown.totalPrice >= 0
  );
}

function isNightlyRate(value: unknown): value is NightlyRate {
  if (typeof value !== "object" || value === null) return false;

  const rate = value as Record<string, unknown>;
  return (
    typeof rate.stayDate === "string"
    && typeof rate.seasonName === "string"
    && typeof rate.pricePerNight === "number"
    && Number.isFinite(rate.pricePerNight)
    && rate.pricePerNight >= 0
  );
}

function isManagedBookingRoom(value: unknown): boolean {
  if (typeof value !== "object" || value === null) return false;

  const room = value as Record<string, unknown>;
  return (
    typeof room.id === "number"
    && typeof room.roomTypeId === "number"
    && typeof room.roomTypeName === "string"
    && (typeof room.roomId === "number" || room.roomId === null)
    && (typeof room.roomNumber === "string" || room.roomNumber === null)
    && typeof room.pricePerNight === "number"
    && typeof room.nights === "number"
    && (room.nightlyRates === undefined
      || (Array.isArray(room.nightlyRates) && room.nightlyRates.every(isNightlyRate)))
    && (room.priceBreakdown === undefined
      || (Array.isArray(room.priceBreakdown) && room.priceBreakdown.every(isPriceBreakdown)))
  );
}

function isManagedBooking(value: unknown): value is BookingResponse {
  if (typeof value !== "object" || value === null) return false;

  const booking = value as Record<string, unknown>;
  return (
    typeof booking.id === "number"
    && typeof booking.bookingCode === "string"
    && typeof booking.guestName === "string"
    && typeof booking.guestPhoneNumber === "string"
    && (typeof booking.guestEmail === "string" || booking.guestEmail === null)
    && typeof booking.checkInDate === "string"
    && typeof booking.checkOutDate === "string"
    && (booking.checkedInAt === undefined || typeof booking.checkedInAt === "string" || booking.checkedInAt === null)
    && (booking.checkedOutAt === undefined || typeof booking.checkedOutAt === "string" || booking.checkedOutAt === null)
    && typeof booking.adults === "number"
    && typeof booking.children === "number"
    && typeof booking.petsIncluded === "boolean"
    && typeof booking.status === "string"
    && bookingStatuses.has(booking.status)
    && typeof booking.subTotal === "number"
    && typeof booking.discountAmount === "number"
    && typeof booking.totalAmount === "number"
    && typeof booking.paidAmount === "number"
    && (typeof booking.specialRequests === "string" || booking.specialRequests === null)
    && Array.isArray(booking.rooms)
    && booking.rooms.every(isManagedBookingRoom)
  );
}

function normalizeBooking(booking: BookingResponse): ManagedBooking {
  return {
    ...booking,
    checkedInAt: booking.checkedInAt ?? null,
    checkedOutAt: booking.checkedOutAt ?? null,
    rooms: booking.rooms.map((room) => ({
      ...room,
      nightlyRates: room.nightlyRates ?? [],
      priceBreakdown: room.priceBreakdown ?? [],
    })),
  };
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isAvailableRoomType(value: unknown): value is AvailableRoomTypeResponse {
  if (typeof value !== "object" || value === null) return false;

  const roomType = value as Record<string, unknown>;
  return (
    typeof roomType.roomTypeId === "number"
    && typeof roomType.name === "string"
    && typeof roomType.pricePerNight === "number"
    && Number.isFinite(roomType.pricePerNight)
    && typeof roomType.availableRooms === "number"
    && Number.isInteger(roomType.availableRooms)
    && roomType.availableRooms > 0
    && (roomType.nights === undefined
      || (typeof roomType.nights === "number"
        && Number.isInteger(roomType.nights)
        && roomType.nights > 0))
    && (roomType.totalPrice === undefined
      || (typeof roomType.totalPrice === "number"
        && Number.isFinite(roomType.totalPrice)
        && roomType.totalPrice >= 0))
    && (roomType.priceBreakdown === undefined
      || (Array.isArray(roomType.priceBreakdown)
        && roomType.priceBreakdown.every(isPriceBreakdown)))
  );
}

function getNights(checkInDate: string, checkOutDate: string): number {
  const toUtcDay = (date: string) => {
    const [year, month, day] = date.split("-").map(Number);
    return Date.UTC(year, month - 1, day) / 86_400_000;
  };
  return Math.max(1, toUtcDay(checkOutDate) - toUtcDay(checkInDate));
}

function normalizeAvailableRoomType(
  roomType: AvailableRoomTypeResponse,
  defaultNights: number,
): AvailableRoomType {
  const nights = roomType.nights ?? defaultNights;
  const totalPrice = roomType.totalPrice ?? roomType.pricePerNight * nights;
  return {
    ...roomType,
    nights,
    totalPrice,
    priceBreakdown: roomType.priceBreakdown ?? [
      {
        seasonName: "Giá cơ bản",
        nights,
        pricePerNight: roomType.pricePerNight,
        totalPrice,
      },
    ],
  };
}

export function getPriceChangeQuote(error: ApiError): AvailableRoomType | null {
  if (typeof error.payload !== "object" || error.payload === null) return null;

  const currentQuote = (error.payload as Record<string, unknown>).currentQuote;
  return isAvailableRoomType(currentQuote)
    ? normalizeAvailableRoomType(currentQuote, currentQuote.nights ?? 1)
    : null;
}

function matchesLegacyQuery(booking: ManagedBooking, query: StaffBookingsQuery): boolean {
  const search = query.search?.trim().toLocaleLowerCase();
  return (
    (!search
      || booking.bookingCode.toLocaleLowerCase().includes(search)
      || booking.guestName.toLocaleLowerCase().includes(search)
      || booking.guestPhoneNumber.toLocaleLowerCase().includes(search))
    && (!query.status || booking.status === query.status)
    && (!query.checkInFrom || booking.checkInDate >= query.checkInFrom)
    && (!query.checkInTo || booking.checkInDate <= query.checkInTo)
    && (!query.checkOutFrom || booking.checkOutDate >= query.checkOutFrom)
    && (!query.checkOutTo || booking.checkOutDate <= query.checkOutTo)
  );
}

export async function getStaffBookings(
  token: string,
  query: StaffBookingsQuery,
): Promise<StaffBookingsPage> {
  const params = new URLSearchParams({
    pageNumber: String(query.pageNumber),
    pageSize: String(query.pageSize),
  });
  if (query.search) params.set("search", query.search);
  if (query.status) params.set("status", query.status);
  if (query.checkInFrom) params.set("checkInFrom", query.checkInFrom);
  if (query.checkInTo) params.set("checkInTo", query.checkInTo);
  if (query.checkOutFrom) params.set("checkOutFrom", query.checkOutFrom);
  if (query.checkOutTo) params.set("checkOutTo", query.checkOutTo);

  const payload = await apiClient.request(`api/Bookings?${params.toString()}`, { token });

  if (Array.isArray(payload) && payload.every(isManagedBooking)) {
    const filtered = payload
      .map(normalizeBooking)
      .filter((booking) => matchesLegacyQuery(booking, query));
    const start = (query.pageNumber - 1) * query.pageSize;
    return {
      items: filtered.slice(start, start + query.pageSize),
      totalCount: filtered.length,
      pageNumber: query.pageNumber,
      pageSize: query.pageSize,
      isLegacyApi: true,
    };
  }

  if (typeof payload !== "object" || payload === null) {
    throw new ApiError("API trả về danh sách đặt phòng không đúng định dạng.", 502);
  }

  const page = payload as Record<string, unknown>;
  if (
    !Array.isArray(page.items)
    || !page.items.every(isManagedBooking)
    || !isNonNegativeInteger(page.totalCount)
    || !Number.isInteger(page.pageNumber)
    || !Number.isInteger(page.pageSize)
    || page.pageNumber !== query.pageNumber
    || page.pageSize !== query.pageSize
  ) {
    throw new ApiError("API trả về danh sách đặt phòng không đúng định dạng.", 502);
  }

  return {
    items: page.items.map(normalizeBooking),
    totalCount: page.totalCount,
    pageNumber: page.pageNumber,
    pageSize: page.pageSize,
    isLegacyApi: false,
  };
}

export async function searchRoomAvailability(
  query: RoomAvailabilitySearch,
): Promise<AvailableRoomType[]> {
  const params = new URLSearchParams({
    checkInDate: query.checkInDate,
    checkOutDate: query.checkOutDate,
    adults: String(query.adults),
    children: String(query.children),
    petsIncluded: String(query.petsIncluded),
  });
  const payload = await apiClient.request(`api/Bookings/availability?${params.toString()}`);

  if (!Array.isArray(payload) || !payload.every(isAvailableRoomType)) {
    throw new ApiError("API trả về danh sách hạng phòng trống không đúng định dạng.", 502);
  }

  const nights = getNights(query.checkInDate, query.checkOutDate);
  return payload.map((roomType) => normalizeAvailableRoomType(roomType, nights));
}

export async function createStaffBooking(
  token: string,
  input: CreateBookingInput,
): Promise<ManagedBooking> {
  const payload = await apiClient.request("api/Bookings", {
    method: "POST",
    body: input,
    token,
  });

  if (!isManagedBooking(payload)) {
    throw new ApiError("API trả về đặt phòng mới không đúng định dạng.", 502);
  }

  return normalizeBooking(payload);
}

export async function getAssignableRooms(
  token: string,
  bookingId: number,
  bookingRoomId: number,
): Promise<ManagedRoom[]> {
  const payload = await apiClient.request(
    `api/Rooms/assignable?bookingId=${bookingId}&bookingRoomId=${bookingRoomId}`,
    { token },
  );

  if (!Array.isArray(payload) || !payload.every(isManagedRoom)) {
    throw new ApiError("API trả về danh sách phòng có thể xếp không đúng định dạng.", 502);
  }

  return payload;
}

export async function changeBookingStatus(
  token: string,
  id: number,
  status: BookingStatus,
): Promise<void> {
  await apiClient.request(`api/Bookings/${id}/status`, {
    method: "PUT",
    body: { status },
    token,
  });
}

export async function assignBookingRoom(
  token: string,
  bookingId: number,
  bookingRoomId: number,
  roomId: number,
): Promise<void> {
  await apiClient.request(`api/Bookings/${bookingId}/rooms/${bookingRoomId}/assign`, {
    method: "POST",
    body: { roomId },
    token,
  });
}
