"use client";

import { useEffect } from "react";
import { Button, Col, Drawer, Form, Input, Row, Select, Space } from "antd";
import HotelIcon, {
  getHotelIconOption,
  hotelIconOptions,
} from "@/shared/components/icons/HotelIcon";
import type { AmenityInput, ManagedAmenity } from "../types";

type AmenityFormValues = {
  category: string;
  name: string;
  iconName?: string;
};

type AmenityEditorDrawerProps = {
  open: boolean;
  amenity: ManagedAmenity | null;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: AmenityInput) => Promise<boolean>;
};

export default function AmenityEditorDrawer({
  open,
  amenity,
  isSaving,
  onCancel,
  onSubmit,
}: AmenityEditorDrawerProps) {
  const [form] = Form.useForm<AmenityFormValues>();
  const legacyIconOption =
    amenity?.iconName
      && !hotelIconOptions.some((option) => option.value === amenity.iconName)
      ? {
          value: amenity.iconName,
          label: (
            <Space>
              <HotelIcon name={amenity.iconName} />
              <span>
                Icon hiện tại: {getHotelIconOption(amenity.iconName)?.label ?? amenity.iconName}
              </span>
            </Space>
          ),
        }
      : null;
  const iconOptions = [
    ...hotelIconOptions.map(({ value, label }) => ({
      value,
      label: (
        <Space>
          <HotelIcon name={value} />
          <span>{label}</span>
        </Space>
      ),
    })),
    ...(legacyIconOption ? [legacyIconOption] : []),
  ];

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        category: amenity?.category ?? "",
        name: amenity?.name ?? "",
        iconName: amenity?.iconName ?? undefined,
      });
    }
  }, [amenity, form, open]);

  function submit(values: AmenityFormValues) {
    void onSubmit({
      category: values.category.trim(),
      name: values.name.trim(),
      iconName: values.iconName?.trim() || null,
    });
  }

  function cancel() {
    if (!isSaving) onCancel();
  }

  return (
    <Drawer
      title={amenity ? "Sửa tiện nghi" : "Thêm tiện nghi"}
      width={720}
      open={open}
      onClose={cancel}
      styles={{ body: { paddingBottom: 80 } }}
      extra={
        <Space>
          <Button onClick={cancel} disabled={isSaving}>
            Hủy
          </Button>
          <Button type="primary" onClick={() => form.submit()} loading={isSaving}>
            Lưu
          </Button>
        </Space>
      }
      destroyOnHidden
    >
      <Form form={form} layout="vertical" requiredMark={false} onFinish={submit}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Nhóm tiện nghi"
              name="category"
              rules={[
                { required: true, message: "Vui lòng nhập nhóm tiện nghi." },
                { max: 120 },
              ]}
            >
              <Input maxLength={120} placeholder="Ví dụ: Trong phòng" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Tên tiện nghi"
              name="name"
              rules={[
                { required: true, message: "Vui lòng nhập tên tiện nghi." },
                { max: 200 },
              ]}
            >
              <Input maxLength={200} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item label="Biểu tượng" name="iconName" rules={[{ max: 50 }]}>
              <Select
                allowClear
                options={iconOptions}
                placeholder="Chọn biểu tượng (không bắt buộc)"
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
}
