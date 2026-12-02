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

export const roomStatusTagColors: Record<RoomStatus, string> = {
  Available: "success",
  Occupied: "error",
  Cleaning: "warning",
  Maintenance: "default",
};

export const roomStatusIconColors: Record<RoomStatus, string> = {
  Available: "#389e0d",
  Occupied: "#cf1322",
  Cleaning: "#d48806",
  Maintenance: "#595959",
};
