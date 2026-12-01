"use client";

import { useState } from "react";
import { Alert, Form, Modal, Select, Spin } from "antd";
import type { ManagedBooking, ManagedBookingRoom, ManagedRoom } from "../types";

type BookingRoomAssignmentModalProps = {
  booking: ManagedBooking | null;
  bookingRoom: ManagedBookingRoom | null;
  rooms: ManagedRoom[];
  isLoadingRooms: boolean;
  isSaving: boolean;
  errorMessage: string;
  onCancel: () => void;
  onAssign: (roomId: number) => Promise<boolean>;
};

export default function BookingRoomAssignmentModal({
  booking,
  bookingRoom,
  rooms,
  isLoadingRooms,
  isSaving,
  errorMessage,
  onCancel,
  onAssign,
}: BookingRoomAssignmentModalProps) {
  const [roomId, setRoomId] = useState<number>();

  async function submit() {
    if (roomId === undefined) return;
    const assigned = await onAssign(roomId);
    if (assigned) onCancel();
  }

  return (
    <Modal
      title={`Xếp phòng — ${booking?.bookingCode ?? ""}`}
      open={booking !== null && bookingRoom !== null}
      okText="Xác nhận xếp phòng"
      cancelText="Đóng"
      onCancel={onCancel}
      onOk={() => void submit()}
      okButtonProps={{ loading: isSaving, disabled: roomId === undefined || isLoadingRooms }}
      destroyOnHidden
    >
      {errorMessage ? <Alert type="error" showIcon message={errorMessage} style={{ marginBottom: 16 }} /> : null}
      <p>
        Hạng phòng: <strong>{bookingRoom?.roomTypeName}</strong>
      </p>
      {isLoadingRooms ? (
        <Spin tip="Đang tải phòng phù hợp..." />
      ) : rooms.length === 0 ? (
        <Alert
          type="warning"
          showIcon
          message="Không có phòng phù hợp"
          description="Kiểm tra tình trạng phòng hoặc thử lại sau."
        />
      ) : (
        <Form layout="vertical">
          <Form.Item label="Phòng có thể xếp">
            <Select
              value={roomId}
              onChange={setRoomId}
              placeholder="Chọn số phòng"
              options={rooms.map((room) => ({
                value: room.id,
                label: `Phòng ${room.roomNumber} · tầng ${room.floor} · ${room.status === "Available" ? "Sẵn sàng" : "Đang có khách"}`,
              }))}
            />
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
}
