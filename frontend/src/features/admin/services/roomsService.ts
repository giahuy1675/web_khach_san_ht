import { ApiError, apiClient } from "@/shared/lib/apiClient";
import { roomStatuses } from "../roomStatuses";
import type { ManagedRoom, ManagedRoomBooking, RoomInput, RoomStatus } from "../types";

const roomStatusValues = new Set<string>(roomStatuses);

function isManagedRoomBooking(value: unknown): value is ManagedRoomBooking {
  if (typeof value !== "object" || value === null) return false;

  const booking = value as Record<string, unknown>;
  return (
    typeof booking.id === "number"
    && typeof booking.bookingCode === "string"
    && typeof booking.guestName === "string"
    && typeof booking.guestPhoneNumber === "string"
    && typeof booking.checkInDate === "string"
    && typeof booking.checkOutDate === "string"
    && (typeof booking.checkedInAt === "string" || booking.checkedInAt === null)
    && (typeof booking.checkedOutAt === "string" || booking.checkedOutAt === null)
    && booking.status === "CheckedIn"
  );
}

export function isManagedRoom(value: unknown): value is ManagedRoom {
  if (typeof value !== "object" || value === null) return false;

  const room = value as Record<string, unknown>;
  return (
    typeof room.id === "number"
    && typeof room.roomNumber === "string"
    && typeof room.floor === "number"
    && typeof room.status === "string"
    && roomStatusValues.has(room.status)
    && (typeof room.notes === "string" || room.notes === null)
    && typeof room.roomTypeId === "number"
    && typeof room.roomTypeName === "string"
    && (
      room.activeBooking === undefined
      || room.activeBooking === null
      || isManagedRoomBooking(room.activeBooking)
    )
  );
}

function mapRoomResponse(payload: unknown): ManagedRoom {
  if (!isManagedRoom(payload)) {
    throw new ApiError("API trả về thông tin phòng không đúng định dạng.", 502);
  }

  return payload;
}

export async function getRooms(token: string): Promise<ManagedRoom[]> {
  const payload = await apiClient.request("api/Rooms", { token });

  if (!Array.isArray(payload) || !payload.every(isManagedRoom)) {
    throw new ApiError("API trả về danh sách phòng không đúng định dạng.", 502);
  }

  return payload;
}

export async function createRoom(token: string, input: RoomInput): Promise<ManagedRoom> {
  const payload = await apiClient.request("api/Rooms", {
    method: "POST",
    body: input,
    token,
  });

  return mapRoomResponse(payload);
}

export async function updateRoom(
  token: string,
  id: number,
  input: RoomInput,
): Promise<ManagedRoom> {
  const payload = await apiClient.request(`api/Rooms/${id}`, {
    method: "PUT",
    body: input,
    token,
  });

  return mapRoomResponse(payload);
}

export async function changeRoomStatus(
  token: string,
  id: number,
  status: RoomStatus,
): Promise<void> {
  await apiClient.request(`api/Rooms/${id}/status`, {
    method: "PUT",
    body: { status },
    token,
  });
}

export async function deleteRoom(token: string, id: number): Promise<void> {
  await apiClient.request(`api/Rooms/${id}`, {
    method: "DELETE",
    token,
  });
}
