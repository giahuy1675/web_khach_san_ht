"use client";

import { useEffect } from "react";
import { AutoComplete, Button, Col, Drawer, Form, Input, Row, Select, Space } from "antd";
import HotelIcon, {
  getHotelIconOption,
  hotelIconOptions,
} from "@/shared/components/icons/HotelIcon";
import type { AmenityInput, ManagedAmenity } from "../types";
import { hasDuplicateAmenity } from "../amenityDuplicates";

type AmenityFormValues = {
  category: string;
  name: string;
  iconName?: string;
};

type AmenityEditorDrawerProps = {
  open: boolean;
  amenity: ManagedAmenity | null;
  amenities: ManagedAmenity[];
  initialCategory: string;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: AmenityInput) => Promise<boolean>;
};

export default function AmenityEditorDrawer({
  open,
  amenity,
  amenities,
  initialCategory,
  isSaving,
  onCancel,
  onSubmit,
}: AmenityEditorDrawerProps) {
  const [form] = Form.useForm<AmenityFormValues>();
  const category = Form.useWatch("category", form) ?? "";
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
    ...hotelIconOptions.map(({ value, label }) => {
      const alreadyExists = hasDuplicateAmenity(amenities, category, label, amenity?.id);
      return {
        value,
        disabled: alreadyExists,
        label: (
          <Space>
            <HotelIcon name={value} />
            <span>{label}{alreadyExists ? " (đã có trong nhóm)" : ""}</span>
          </Space>
        ),
      };
    }),
    ...(legacyIconOption ? [legacyIconOption] : []),
  ];

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        category: amenity?.category ?? initialCategory,
        name: amenity?.name ?? "",
        iconName: amenity?.iconName ?? undefined,
      });
    }
  }, [amenity, form, initialCategory, open]);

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
              extra={amenity ? undefined : "Nhập tên nhóm mới để tạo nhóm cùng tiện nghi này."}
              rules={[
                { required: true, message: "Vui lòng nhập nhóm tiện nghi." },
                { max: 120 },
              ]}
            >
              <AutoComplete
                options={[...new Set(amenities.map((item) => item.category))].map((value) => ({ value }))}
                filterOption={(input, option) =>
                  (option?.value ?? "").toLocaleLowerCase().includes(input.toLocaleLowerCase())
                }
              >
                <Input maxLength={120} placeholder="Chọn hoặc nhập nhóm mới" />
              </AutoComplete>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Tên tiện nghi"
              name="name"
              dependencies={["category"]}
              rules={[
                { required: true, message: "Vui lòng nhập tên tiện nghi." },
                { max: 200 },
                {
                  validator: (_, name: string | undefined) =>
                    hasDuplicateAmenity(
                      amenities,
                      form.getFieldValue("category") ?? "",
                      name ?? "",
                      amenity?.id,
                    )
                      ? Promise.reject(new Error("Tiện nghi này đã có trong nhóm."))
                      : Promise.resolve(),
                },
              ]}
            >
              <Input maxLength={200} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="Biểu tượng"
              name="iconName"
              extra="Các tiện nghi đã có trong nhóm sẽ không thể chọn."
              rules={[{ max: 50 }]}
            >
              <Select
                allowClear
                options={iconOptions}
                placeholder="Chọn biểu tượng (không bắt buộc)"
                onChange={(iconName: string | undefined) => {
                  const selectedOption = hotelIconOptions.find(
                    (option) => option.value === iconName,
                  );
                  if (selectedOption) form.setFieldValue("name", selectedOption.label);
                }}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
}
