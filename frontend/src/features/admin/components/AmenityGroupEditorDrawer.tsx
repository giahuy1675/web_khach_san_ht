"use client";

import { useEffect } from "react";
import { Button, Drawer, Form, Input, Select, Space, Table, Typography } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import HotelIcon, { hotelIconOptions } from "@/shared/components/icons/HotelIcon";
import type { AmenityGroupInput, ManagedAmenityGroup } from "../types";

type Props = {
  open: boolean;
  group: ManagedAmenityGroup | null;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: AmenityGroupInput) => Promise<boolean>;
};

export default function AmenityGroupEditorDrawer({ open, group, isSaving, onCancel, onSubmit }: Props) {
  const [form] = Form.useForm<AmenityGroupInput>();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue({
      name: group?.name ?? "",
      iconName: group?.iconName ?? undefined,
      items: group?.amenities.map((item) => ({ id: item.id, name: item.name })) ?? [{ id: null, name: "" }],
    });
  }, [form, group, open]);

  function submit(values: AmenityGroupInput) {
    void onSubmit({
      name: values.name.trim(),
      iconName: values.iconName,
      items: values.items.map((item) => ({ id: item.id ?? null, name: item.name.trim() })),
    });
  }

  return (
    <Drawer
      title={group ? "Sửa nhóm tiện nghi" : "Thêm nhóm tiện nghi"}
      width="min(800px, 100vw)"
      open={open}
      onClose={onCancel}
      destroyOnHidden
      extra={
        <Space>
          <Button onClick={onCancel} disabled={isSaving}>Hủy</Button>
          <Button type="primary" loading={isSaving} onClick={() => form.submit()}>Lưu</Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={submit}>
        <Form.Item
          label="Biểu tượng nhóm"
          name="iconName"
          rules={[{ required: true, message: "Vui lòng chọn biểu tượng." }]}
        >
          <Select
            showSearch optionFilterProp="searchLabel" placeholder="Chọn biểu tượng nhóm"
            options={hotelIconOptions.map((option) => ({
              value: option.value,
              searchLabel: option.label,
              label: <Space><HotelIcon name={option.value} />{option.label}</Space>,
            }))}
            onChange={(value: string) => {
              const option = hotelIconOptions.find((item) => item.value === value);
              if (!group && !form.isFieldTouched("name") && option) form.setFieldValue("name", option.label);
            }}
          />
        </Form.Item>
        <Form.Item
          label="Tên nhóm"
          name="name"
          rules={[
            { required: true, whitespace: true, message: "Vui lòng nhập tên nhóm." },
            { max: 120, message: "Tên nhóm tối đa 120 ký tự." },
          ]}
        >
          <Input maxLength={120} />
        </Form.Item>
        <Typography.Paragraph type="secondary">
          Những hạng phòng đã gán nhóm sẽ tự cập nhật khi bạn lưu thay đổi danh sách.
        </Typography.Paragraph>
        <Form.List
          name="items"
          rules={[{
            validator: async (_, items: AmenityGroupInput["items"] | undefined) => {
              if (!items?.length) throw new Error("Hãy thêm ít nhất một tiện nghi.");
              const names = items.map((item) => item?.name?.trim().toLocaleLowerCase()).filter(Boolean);
              if (new Set(names).size !== names.length) throw new Error("Tên tiện nghi trong nhóm không được trùng.");
            },
          }]}
        >
          {(fields, { add, remove }, { errors }) => (
            <>
              <Table
                size="small"
                rowKey="key"
                pagination={false}
                dataSource={fields}
                columns={[
                  {
                    title: "Mã",
                    width: 90,
                    render: (_value, field) => (
                      <>
                        <Form.Item name={[field.name, "id"]} hidden><Input /></Form.Item>
                        {form.getFieldValue(["items", field.name, "id"]) ?? "Mới"}
                      </>
                    ),
                  },
                  {
                    title: "Tiện nghi chi tiết",
                    render: (_value, field) => (
                      <Form.Item
                        name={[field.name, "name"]}
                        style={{ marginBottom: 0 }}
                        rules={[
                          { required: true, whitespace: true, message: "Vui lòng nhập tên." },
                          { max: 200, message: "Tối đa 200 ký tự." },
                        ]}
                      >
                        <Input maxLength={200} placeholder="Ví dụ: Ban công" />
                      </Form.Item>
                    ),
                  },
                  {
                    title: "Xóa",
                    width: 70,
                    render: (_value, field) => (
                      <Button
                        type="text" danger icon={<DeleteOutlined />}
                        aria-label={`Xóa dòng tiện nghi ${field.name + 1}`}
                        disabled={fields.length <= 1 || isSaving}
                        onClick={() => remove(field.name)}
                      />
                    ),
                  },
                ]}
              />
              <Form.ErrorList errors={errors} />
              <Button icon={<PlusOutlined />} onClick={() => add({ id: null, name: "" })} disabled={fields.length >= 100 || isSaving} style={{ marginTop: 16 }}>
                Thêm dòng tiện nghi
              </Button>
            </>
          )}
        </Form.List>
      </Form>
    </Drawer>
  );
}
