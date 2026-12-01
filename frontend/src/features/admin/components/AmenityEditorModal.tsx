"use client";

import { useEffect } from "react";
import { Alert, Form, Input, Modal } from "antd";
import type { AmenityInput, ManagedAmenity } from "../types";

type AmenityFormValues = {
  category: string;
  name: string;
  iconName: string;
};

type AmenityEditorModalProps = {
  open: boolean;
  amenity: ManagedAmenity | null;
  isSaving: boolean;
  errorMessage: string;
  onCancel: () => void;
  onSubmit: (input: AmenityInput) => Promise<boolean>;
};

export default function AmenityEditorModal({
  open,
  amenity,
  isSaving,
  errorMessage,
  onCancel,
  onSubmit,
}: AmenityEditorModalProps) {
  const [form] = Form.useForm<AmenityFormValues>();

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        category: amenity?.category ?? "",
        name: amenity?.name ?? "",
        iconName: amenity?.iconName ?? "",
      });
    }
  }, [amenity, form, open]);

  function submit(values: AmenityFormValues) {
    void onSubmit({
      category: values.category.trim(),
      name: values.name.trim(),
      iconName: values.iconName.trim() || null,
    });
  }

  return (
    <Modal
      title={amenity ? "Sửa tiện nghi" : "Thêm tiện nghi"}
      open={open}
      okText="Lưu"
      cancelText="Hủy"
      onCancel={onCancel}
      onOk={() => form.submit()}
      okButtonProps={{ loading: isSaving }}
      destroyOnHidden
    >
      {errorMessage ? <Alert type="error" showIcon message={errorMessage} style={{ marginBottom: 16 }} /> : null}
      <Form form={form} layout="vertical" onFinish={submit}>
        <Form.Item
          label="Nhóm tiện nghi"
          name="category"
          rules={[{ required: true, message: "Vui lòng nhập nhóm tiện nghi." }, { max: 120 }]}
        >
          <Input maxLength={120} placeholder="Ví dụ: Trong phòng" />
        </Form.Item>
        <Form.Item
          label="Tên tiện nghi"
          name="name"
          rules={[{ required: true, message: "Vui lòng nhập tên tiện nghi." }, { max: 200 }]}
        >
          <Input maxLength={200} />
        </Form.Item>
        <Form.Item label="Tên icon (nếu có)" name="iconName" rules={[{ max: 50 }]}>
          <Input maxLength={50} placeholder="Ví dụ: WifiOutlined" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
