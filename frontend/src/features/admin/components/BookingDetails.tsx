"use client";

import { Button, Descriptions, Drawer, Popconfirm, Space, Tag } from "antd";
import { bookingStatusLabels } from "../bookingStatuses";
import type { ManagedBooking, ManagedBookingRoom } from "../types";

type BookingDetailsProps = {
  booking: ManagedBooking | null;
  isSaving: boolean;
  onClose: () => void;
  onAssignRoom: (booking: ManagedBooking, room: ManagedBookingRoom) => void;
  onChangeStatus: (
    booking: ManagedBooking,
    status: "Confirmed" | "Cancelled" | "CheckedIn" | "CheckedOut",
  ) => void;
};

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const vietnamDateTimeFormatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

function formatActualDateTime(value: string | null): string {
  if (!value) return "Chưa ghi nhận";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Thời gian không hợp lệ"
    : vietnamDateTimeFormatter.format(date);
}

export default function BookingDetails({
  booking,
  isSaving,
  onClose,
  onAssignRoom,
  onChangeStatus,
}: BookingDetailsProps) {
  const allRoomsAssigned =
    booking !== null && booking.rooms.length > 0 && booking.rooms.every((room) => room.roomId !== null);
  const actions: Array<{
    label: string;
    status: "Confirmed" | "Cancelled" | "CheckedIn" | "CheckedOut";
    danger?: boolean;
    disabled?: boolean;
  }> = [];

  if (booking?.status === "Pending") {
    actions.push(
      { label: "Xác nhận", status: "Confirmed" },
      { label: "Hủy đặt phòng", status: "Cancelled", danger: true },
    );
  } else if (booking?.status === "Confirmed") {
    actions.push(
      { label: "Nhận phòng", status: "CheckedIn", disabled: !allRoomsAssigned },
      { label: "Hủy đặt phòng", status: "Cancelled", danger: true },
    );
  } else if (booking?.status === "CheckedIn") {
    actions.push({ label: "Trả phòng", status: "CheckedOut" });
  }

  return (
    <Drawer
      title={booking ? `Đặt phòng ${booking.bookingCode} — ${booking.guestName}` : "Chi tiết đặt phòng"}
      placement="right"
      size="min(960px, calc(100vw - 32px))"
      open={booking !== null}
      onClose={onClose}
      extra={<Button onClick={onClose}>Đóng</Button>}
      destroyOnHidden
    >
      {booking ? (
        <div>
          <Descriptions bordered size="small" column={{ xs: 1, sm: 2 }}>
            <Descriptions.Item label="Mã đặt phòng">{booking.bookingCode}</Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              <Tag>{bookingStatusLabels[booking.status]}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Khách hàng">{booking.guestName}</Descriptions.Item>
            <Descriptions.Item label="Điện thoại">{booking.guestPhoneNumber}</Descriptions.Item>
            <Descriptions.Item label="Email">{booking.guestEmail || "—"}</Descriptions.Item>
            <Descriptions.Item label="Ngày nhận phòng">{booking.checkInDate}</Descriptions.Item>
            <Descriptions.Item label="Ngày trả phòng">{booking.checkOutDate}</Descriptions.Item>
            <Descriptions.Item label="Thời điểm nhận phòng thực tế">
              {formatActualDateTime(booking.checkedInAt)}
            </Descriptions.Item>
            <Descriptions.Item label="Thời điểm trả phòng thực tế">
              {formatActualDateTime(booking.checkedOutAt)}
            </Descriptions.Item>
            <Descriptions.Item label="Người lưu trú">
              {booking.adults} người lớn, {booking.children} trẻ em
            </Descriptions.Item>
            <Descriptions.Item label="Vật nuôi">
              {booking.petsIncluded ? "Có" : "Không"}
            </Descriptions.Item>
            <Descriptions.Item label="Tạm tính">
              {currencyFormatter.format(booking.subTotal)}
            </Descriptions.Item>
            <Descriptions.Item label="Giảm giá">
              {currencyFormatter.format(booking.discountAmount)}
            </Descriptions.Item>
            <Descriptions.Item label="Tổng tiền">
              {currencyFormatter.format(booking.totalAmount)}
            </Descriptions.Item>
            <Descriptions.Item label="Đã thanh toán">
              {currencyFormatter.format(booking.paidAmount)}
            </Descriptions.Item>
            <Descriptions.Item label="Yêu cầu đặc biệt" span={2}>
              {booking.specialRequests || "Không có"}
            </Descriptions.Item>
          </Descriptions>
          <h3>Phòng trong đơn</h3>
          <Space direction="vertical" style={{ width: "100%" }}>
            {booking.rooms.map((room) => (
              <div key={room.id}>
                <Tag color="geekblue">{room.roomTypeName}</Tag>
                <span>
                  {room.roomNumber ? `Phòng ${room.roomNumber}` : "Chưa xếp phòng"} ·{" "}
                  {currencyFormatter.format(
                    room.priceBreakdown.reduce((total, item) => total + item.totalPrice, 0),
                  )} · {room.nights} đêm
                </span>
                <ul>
                  {room.priceBreakdown.map((item) => (
                    <li key={`${item.seasonName}:${item.pricePerNight}`}>
                      {item.seasonName}: {item.nights} đêm ×{" "}
                      {currencyFormatter.format(item.pricePerNight)}
                    </li>
                  ))}
                </ul>
                {booking.status === "Pending" || booking.status === "Confirmed" ? (
                  <Button
                    type="link"
                    disabled={isSaving}
                    onClick={() => onAssignRoom(booking, room)}
                  >
                    {room.roomId === null ? "Xếp phòng" : "Đổi phòng"}
                  </Button>
                ) : null}
              </div>
            ))}
          </Space>
          {booking.status === "Confirmed" && !allRoomsAssigned ? (
            <p>Hãy xếp đủ phòng trước khi nhận phòng.</p>
          ) : null}
          {actions.length > 0 ? (
            <Space wrap style={{ marginTop: 16 }}>
              {actions.map((action) => (
                <Popconfirm
                  key={action.status}
                  title={`Xác nhận thao tác “${action.label}”?`}
                  okText="Xác nhận"
                  cancelText="Quay lại"
                  okButtonProps={{ danger: action.danger, loading: isSaving }}
                  onConfirm={() => onChangeStatus(booking, action.status)}
                >
                  <Button
                    danger={action.danger}
                    type={action.danger ? "default" : "primary"}
                    disabled={isSaving || action.disabled}
                  >
                    {action.label}
                  </Button>
                </Popconfirm>
              ))}
            </Space>
          ) : null}
        </div>
      ) : null}
    </Drawer>
  );
}
