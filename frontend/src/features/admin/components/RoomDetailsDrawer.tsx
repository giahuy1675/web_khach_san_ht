"use client";

import { Alert, Button, Descriptions, Drawer, Space, Tag } from "antd";
import { EditOutlined } from "@ant-design/icons";
import { roomStatusLabels, roomStatusTagColors } from "../roomStatuses";
import { bookingStatusLabels } from "../bookingStatuses";
import type { ManagedRoom } from "../types";

type RoomDetailsDrawerProps = {
  room: ManagedRoom | null;
  onClose: () => void;
  onEdit?: (room: ManagedRoom) => void;
};

const vietnamDateTimeFormatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("vi-VN");
}

function formatDateTime(value: string | null) {
  if (!value) return "Chưa ghi nhận";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Thời gian không hợp lệ"
    : vietnamDateTimeFormatter.format(date);
}

export default function RoomDetailsDrawer({
  room,
  onClose,
  onEdit,
}: RoomDetailsDrawerProps) {
  return (
    <Drawer
      title={room ? `Chi tiết phòng ${room.roomNumber}` : "Chi tiết phòng"}
      placement="right"
      size={500}
      open={room !== null}
      onClose={onClose}
      extra={
        <Space>
          <Button onClick={onClose}>Đóng</Button>
          {onEdit ? (
            <Button
              type="primary"
              icon={<EditOutlined />}
              disabled={!room}
              onClick={() => {
                if (!room) return;
                onClose();
                onEdit(room);
              }}
            >
              Chỉnh sửa
            </Button>
          ) : null}
        </Space>
      }
      destroyOnHidden
    >
      {room ? (
        <>
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Mã phòng nội bộ">{room.id}</Descriptions.Item>
            <Descriptions.Item label="Số phòng">{room.roomNumber}</Descriptions.Item>
            <Descriptions.Item label="Tầng">{room.floor}</Descriptions.Item>
            <Descriptions.Item label="Hạng phòng">{room.roomTypeName}</Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              <Tag color={roomStatusTagColors[room.status]}>{roomStatusLabels[room.status]}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Ghi chú vận hành">
              {room.notes || "Chưa có ghi chú."}
            </Descriptions.Item>
          </Descriptions>
          {room.activeBooking ? (
            <section style={{ marginTop: 24 }}>
              <h3>Đặt phòng đang lưu trú</h3>
              <Descriptions bordered column={1} size="small">
                <Descriptions.Item label="Mã đặt phòng">
                  {room.activeBooking.bookingCode}
                </Descriptions.Item>
                <Descriptions.Item label="Trạng thái đặt phòng">
                  <Tag>{bookingStatusLabels[room.activeBooking.status]}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Khách hàng">
                  {room.activeBooking.guestName}
                </Descriptions.Item>
                <Descriptions.Item label="Điện thoại">
                  {room.activeBooking.guestPhoneNumber}
                </Descriptions.Item>
                <Descriptions.Item label="Ngày nhận phòng">
                  {formatDate(room.activeBooking.checkInDate)}
                </Descriptions.Item>
                <Descriptions.Item label="Ngày trả phòng">
                  {formatDate(room.activeBooking.checkOutDate)}
                </Descriptions.Item>
                <Descriptions.Item label="Giờ nhận phòng thực tế">
                  {formatDateTime(room.activeBooking.checkedInAt)}
                </Descriptions.Item>
              </Descriptions>
            </section>
          ) : room.status === "Occupied" ? (
            <Alert
              type="warning"
              showIcon
              title="Phòng đang có khách nhưng chưa tìm thấy đặt phòng đang lưu trú được liên kết."
              style={{ marginTop: 24 }}
            />
          ) : null}
        </>
      ) : null}
    </Drawer>
  );
}
