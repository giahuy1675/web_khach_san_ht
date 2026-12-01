"use client";

import { useEffect } from "react";
import { Alert, Form, Modal, Select } from "antd";
import type { ManagedAmenity, ManagedRoomType } from "../types";

type AmenitiesFormValues = { amenityIds?: number[] };

type RoomTypeAmenitiesModalProps = {
  open: boolean;
  roomType: ManagedRoomType | null;
  amenities: ManagedAmenity[];
  isSaving: boolean;
  errorMessage: string;
  onCancel: () => void;
  onSubmit: (roomTypeId: number, amenityIds: number[]) => Promise<boolean>;
};

export default function RoomTypeAmenitiesModal({
  open,
  roomType,
  amenities,
  isSaving,
  errorMessage,
  onCancel,
  onSubmit,
}: RoomTypeAmenitiesModalProps) {
  const [form] = Form.useForm<AmenitiesFormValues>();

  useEffect(() => {
    if (open) form.setFieldsValue({ amenityIds: roomType?.amenities.map(({ id }) => id) ?? [] });
  }, [form, open, roomType]);

  function submit(values: AmenitiesFormValues) {
    if (roomType) void onSubmit(roomType.id, values.amenityIds ?? []);
  }

  const options = amenities.map((amenity) => ({
    value: amenity.id,
    label: `${amenity.category} — ${amenity.name}`,
  }));

  return (
    <Modal
      title={`Tiện nghi: ${roomType?.name ?? ""}`}
      open={open}
      okText="Lưu tiện nghi"
      cancelText="Hủy"
      onCancel={onCancel}
      onOk={() => form.submit()}
      okButtonProps={{ loading: isSaving }}
      destroyOnHidden
    >
      <p>Danh sách này thay thế toàn bộ tiện nghi hiện có của hạng phòng.</p>
      {errorMessage ? <Alert type="error" showIcon message={errorMessage} style={{ marginBottom: 16 }} /> : null}
      <Form form={form} layout="vertical" onFinish={submit}>
        <Form.Item name="amenityIds" label="Chọn tiện nghi">
          <Select
            mode="multiple"
            allowClear
            placeholder="Chọn một hoặc nhiều tiện nghi"
            options={options}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
