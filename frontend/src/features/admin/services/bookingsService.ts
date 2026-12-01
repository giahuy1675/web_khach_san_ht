import { ApiError, apiClient } from "@/shared/lib/apiClient";
import type { BookingStatus, ManagedBooking, ManagedRoom } from "../types";
import { isManagedRoom } from "./roomsService";

const bookingStatuses = new Set<string>([
  "Pending",
  "Confirmed",
  "CheckedIn",
  "CheckedOut",
  "Cancelled",
]);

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
  );
}

function isManagedBooking(value: unknown): value is ManagedBooking {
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

export async function getStaffBookings(token: string): Promise<ManagedBooking[]> {
  const payload = await apiClient.request("api/Bookings", { token });

  if (!Array.isArray(payload) || !payload.every(isManagedBooking)) {
    throw new ApiError("API trả về danh sách đặt phòng không đúng định dạng.", 502);
  }

  return payload;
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
