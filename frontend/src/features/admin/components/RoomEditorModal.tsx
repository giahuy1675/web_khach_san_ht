"use client";

import { useEffect } from "react";
import { Form, Input, InputNumber, Modal, Select } from "antd";
import type { ManagedRoom, ManagedRoomType, RoomInput } from "../types";

type RoomFormValues = RoomInput;

type RoomEditorModalProps = {
  open: boolean;
  room: ManagedRoom | null;
  roomTypes: ManagedRoomType[];
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: RoomInput) => Promise<boolean>;
};

export default function RoomEditorModal({
  open,
  room,
  roomTypes,
  isSaving,
  onCancel,
  onSubmit,
}: RoomEditorModalProps) {
  const [form] = Form.useForm<RoomFormValues>();
  const roomTypeId = roomTypes.some((roomType) => roomType.id === room?.roomTypeId)
    ? room?.roomTypeId
    : undefined;

  useEffect(() => {
    if (!open) return;

    form.setFieldsValue({
      roomNumber: room?.roomNumber ?? "",
      floor: room?.floor ?? 0,
      roomTypeId,
      notes: room?.notes ?? "",
    });
  }, [form, open, room, roomTypeId]);

  function submit(values: RoomFormValues) {
    void onSubmit({
      ...values,
      roomNumber: values.roomNumber.trim(),
      notes: values.notes?.trim() || null,
    });
  }

  return (
    <Modal
      title={room ? "Cập nhật phòng" : "Thêm phòng"}
      open={open}
      okText={room ? "Lưu thay đổi" : "Thêm phòng"}
      cancelText="Hủy"
      onCancel={onCancel}
      onOk={() => form.submit()}
      okButtonProps={{ loading: isSaving, disabled: roomTypes.length === 0 }}
      destroyOnHidden
    >
      {roomTypes.length === 0 ? (
        <p>Chưa có hạng phòng đang kinh doanh. Hãy tạo hạng phòng trước.</p>
      ) : null}
      {room && !roomTypeId ? (
        <p>Hạng phòng hiện tại đã ngừng kinh doanh. Hãy chọn một hạng phòng đang kinh doanh.</p>
      ) : null}
      <Form form={form} layout="vertical" onFinish={submit}>
        <Form.Item
          label="Số phòng"
          name="roomNumber"
          rules={[
            { required: true, message: "Vui lòng nhập số phòng." },
            { max: 20, message: "Số phòng tối đa 20 ký tự." },
          ]}
        >
          <Input maxLength={20} autoComplete="off" />
        </Form.Item>
        <Form.Item
          label="Tầng"
          name="floor"
          rules={[
            { required: true, message: "Vui lòng nhập tầng." },
            { type: "number", min: 0, max: 100, message: "Tầng phải từ 0 đến 100." },
          ]}
        >
          <InputNumber min={0} max={100} precision={0} style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item
          label="Hạng phòng"
          name="roomTypeId"
          rules={[{ required: true, message: "Vui lòng chọn hạng phòng." }]}
        >
          <Select
            placeholder="Chọn hạng phòng"
            options={roomTypes.map((roomType) => ({
              value: roomType.id,
              label: `${roomType.code} – ${roomType.name}`,
            }))}
          />
        </Form.Item>
        <Form.Item
          label="Ghi chú"
          name="notes"
          rules={[{ max: 500, message: "Ghi chú tối đa 500 ký tự." }]}
        >
          <Input.TextArea rows={3} maxLength={500} showCount />
        </Form.Item>
      </Form>
    </Modal>
  );
}
