"use client";

import { useEffect } from "react";
import { Alert, Button, Col, Drawer, Form, Input, InputNumber, Row, Select, Space } from "antd";
import type { ManagedRoom, ManagedRoomType, RoomInput } from "../types";
import CloudinaryImageManager from "./CloudinaryImageManager";

type RoomFormValues = RoomInput;

type RoomEditorDrawerProps = {
  open: boolean;
  room: ManagedRoom | null;
  roomTypes: ManagedRoomType[];
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: RoomInput) => Promise<boolean>;
};

export default function RoomEditorDrawer({
  open,
  room,
  roomTypes,
  isSaving,
  onCancel,
  onSubmit,
}: RoomEditorDrawerProps) {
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

  function cancel() {
    if (!isSaving) onCancel();
  }

  return (
    <Drawer
      title={room ? "Cập nhật phòng" : "Thêm phòng"}
      width={720}
      open={open}
      onClose={cancel}
      styles={{ body: { paddingBottom: 80 } }}
      extra={
        <Space>
          <Button onClick={cancel} disabled={isSaving}>
            Hủy
          </Button>
          <Button
            type="primary"
            onClick={() => form.submit()}
            loading={isSaving}
            disabled={roomTypes.length === 0}
          >
            {room ? "Lưu thay đổi" : "Thêm phòng"}
          </Button>
        </Space>
      }
      destroyOnHidden
    >
      {roomTypes.length === 0 ? (
        <Alert
          type="info"
          showIcon
          title="Chưa có hạng phòng đang kinh doanh. Hãy tạo hạng phòng trước."
          style={{ marginBottom: 16 }}
        />
      ) : null}
      {room && !roomTypeId ? (
        <Alert
          type="warning"
          showIcon
          title="Hạng phòng hiện tại đã ngừng kinh doanh. Hãy chọn một hạng phòng đang kinh doanh."
          style={{ marginBottom: 16 }}
        />
      ) : null}
      <Form form={form} layout="vertical" requiredMark={false} onFinish={submit}>
        <Row gutter={16}>
          <Col span={12}>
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
          </Col>
          <Col span={12}>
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
          </Col>
        </Row>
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
      {open && room ? (
        <CloudinaryImageManager
          key={room.id}
          ownerType="Room"
          ownerId={room.id}
          title={`Ảnh phòng ${room.roomNumber}`}
        />
      ) : open ? (
        <Alert
          type="info"
          showIcon
          title="Lưu phòng, sau đó mở cập nhật phòng để thêm và quản lý ảnh."
          style={{ marginTop: 24 }}
        />
      ) : null}
    </Drawer>
  );
}
