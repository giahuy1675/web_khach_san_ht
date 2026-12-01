import type { RoomStatus } from "./types";

export const roomStatuses: RoomStatus[] = [
  "Available",
  "Occupied",
  "Cleaning",
  "Maintenance",
];

export const roomStatusLabels: Record<RoomStatus, string> = {
  Available: "Sẵn sàng",
  Occupied: "Đang có khách",
  Cleaning: "Đang dọn",
  Maintenance: "Bảo trì",
};
