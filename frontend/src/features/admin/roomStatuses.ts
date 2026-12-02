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
  Maintenance: "#FF6F00",
};

export const roomStatusIconColors: Record<RoomStatus, string> = {
  Available: "#76FF03",
  Occupied: "#D50000",
  Cleaning: "#FFFF00",
  Maintenance: "#FF6F00",
};
