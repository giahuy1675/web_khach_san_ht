import type { BookingStatus } from "./types";

export const bookingStatusLabels: Record<BookingStatus, string> = {
  Pending: "Chờ xác nhận",
  Confirmed: "Đã xác nhận",
  CheckedIn: "Đang lưu trú",
  CheckedOut: "Đã trả phòng",
  Cancelled: "Đã hủy",
};

export const bookingStatusColors: Record<BookingStatus, string> = {
  Pending: "gold",
  Confirmed: "blue",
  CheckedIn: "green",
  CheckedOut: "default",
  Cancelled: "red",
};
