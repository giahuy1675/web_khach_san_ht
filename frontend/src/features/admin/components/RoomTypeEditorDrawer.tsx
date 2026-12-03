"use client";

import { useEffect } from "react";
import {
  Alert,
  Button,
  Col,
  ConfigProvider,
  Drawer,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Switch,
  Typography,
} from "antd";
import type {
  ManagedAmenityGroup,
  ManagedRoomType,
  RoomTypeUpdateInput,
} from "../types";
import { formatVndInWords } from "../formatVndInWords";
import CloudinaryImageManager from "./CloudinaryImageManager";

export type RoomTypeEditorValues = RoomTypeUpdateInput & {
  amenityGroupIds: number[];
};

type RoomTypeEditorDrawerProps = {
  open: boolean;
  roomType: ManagedRoomType | null;
  amenityGroups: ManagedAmenityGroup[];
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: RoomTypeEditorValues) => Promise<boolean>;
};

export default function RoomTypeEditorDrawer({
  open,
  roomType,
  amenityGroups,
  isSaving,
  onCancel,
  onSubmit,
}: RoomTypeEditorDrawerProps) {
  const [form] = Form.useForm<RoomTypeEditorValues>();
  const basePricePerNight = Form.useWatch("basePricePerNight", form);
  const priceInWords = formatVndInWords(basePricePerNight);
  const availableGroups = amenityGroups.filter(
    (group) => group.roomTypeId === null || group.roomTypeId === roomType?.id,
  );

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue({
      name: roomType?.name ?? "",
      description: roomType?.description ?? "",
      basePricePerNight: roomType?.basePricePerNight ?? 0,
      areaSqm: roomType?.areaSqm ?? 1,
      bedType: roomType?.bedType ?? "",
      viewType: roomType?.viewType ?? "",
      maxAdults: roomType?.maxAdults ?? 1,
      maxChildren: roomType?.maxChildren ?? 0,
      maxOccupancy: roomType?.maxOccupancy ?? 1,
      allowsPets: roomType?.allowsPets ?? false,
      isActive: roomType?.isActive ?? true,
      amenityGroupIds: roomType?.amenityGroupIds ?? [],
    });
  }, [form, open, roomType]);

  function submit(values: RoomTypeEditorValues) {
    const { amenityGroupIds, ...roomTypeValues } = values;
    const input: RoomTypeUpdateInput = {
      ...roomTypeValues,
      name: roomTypeValues.name.trim(),
      description: roomTypeValues.description.trim(),
      bedType: roomTypeValues.bedType.trim(),
      viewType: roomTypeValues.viewType.trim(),
    };
    void onSubmit({ ...input, amenityGroupIds });
  }

  function cancel() {
    if (!isSaving) onCancel();
  }

  return (
    <Drawer
      title={roomType ? "Cập nhật hạng phòng" : "Thêm hạng phòng"}
      open={open}
      width="min(960px, 100vw)"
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
      <Form
        form={form}
        layout="vertical"
        onFinish={submit}
      >
        <Row gutter={[16, 0]}>
          <Col xs={24} md={12}>
            <Form.Item label="Tên hạng phòng" name="name" rules={[{ required: true }, { max: 200 }]}>
              <Input maxLength={200} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Mã hạng phòng" extra={roomType ? undefined : "Mã số được tạo tự động khi lưu."}>
              <Input value={roomType?.code ?? ""} placeholder="Tự tạo sau khi lưu" readOnly />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              label="Mô tả"
              name="description"
              rules={[{ required: true }, { max: 2000 }]}
            >
              <Input.TextArea rows={3} maxLength={2000} showCount />
            </Form.Item>
          </Col>
          <Col span={24}>
            <ConfigProvider
              theme={{
                token: {
                  controlItemBgActiveHover: "#dceaff",
                },
                components: {
                  Select: {
                    optionActiveBg: "#f3f7fc",
                    optionSelectedBg: "#e8f1ff",
                    optionSelectedColor: "#202124",
                  },
                },
              }}
            >
              <Form.Item label="Nhóm tiện nghi" name="amenityGroupIds" extra="Mỗi nhóm chỉ gán cho một hạng phòng.">
                <Select
                  mode="multiple"
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  maxTagCount="responsive"
                  disabled={availableGroups.length === 0}
                  placeholder="Chọn một hoặc nhiều nhóm tiện nghi"
                  options={availableGroups.map((group) => ({
                    value: group.id,
                    label: `${group.name} (${group.amenities.length} tiện nghi)`,
                  }))}
                />
              </Form.Item>
            </ConfigProvider>
            {availableGroups.length === 0 ? (
              <Alert
                type="info"
                showIcon
                title="Chưa có nhóm tiện nghi chưa gán để chọn."
                style={{ marginBottom: 24 }}
              />
            ) : null}
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Giá mỗi đêm (VNĐ)">
              <Form.Item
                name="basePricePerNight"
                noStyle
                rules={[{ required: true }, { type: "number", min: 1 }]}
              >
                <InputNumber<number>
                  min={1}
                  precision={0}
                  style={{ width: "100%" }}
                  formatter={(value) => `${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
                  parser={(value) => Number(value?.replace(/\./g, "") ?? "")}
                />
              </Form.Item>
              {priceInWords ? (
                <Typography.Text
                  type="secondary"
                  style={{ display: "block", marginTop: 8, lineHeight: 1.4 }}
                >
                  Bằng chữ: {priceInWords}
                </Typography.Text>
              ) : null}
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              label="Diện tích (m²)"
              name="areaSqm"
              rules={[{ required: true }, { type: "number", min: 1 }]}
            >
              <InputNumber min={1} precision={0} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Loại giường" name="bedType" rules={[{ required: true }, { max: 150 }]}>
              <Input maxLength={150} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Hướng nhìn" name="viewType" rules={[{ required: true }, { max: 150 }]}>
              <Input maxLength={150} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item
              label="Số người lớn tối đa"
              name="maxAdults"
              rules={[{ required: true }, { type: "number", min: 1, max: 100 }]}
            >
              <InputNumber min={1} max={100} precision={0} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item
              label="Số trẻ em tối đa"
              name="maxChildren"
              rules={[{ required: true }, { type: "number", min: 0, max: 100 }]}
            >
              <InputNumber min={0} max={100} precision={0} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item
              label="Tổng sức chứa"
              name="maxOccupancy"
              rules={[{ required: true }, { type: "number", min: 1, max: 100 }]}
            >
              <InputNumber min={1} max={100} precision={0} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24} md={roomType ? 12 : 24}>
            <Form.Item label="Cho phép vật nuôi" name="allowsPets" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
          {roomType ? (
            <Col xs={24} md={12}>
              <Form.Item label="Đang kinh doanh" name="isActive" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
          ) : null}
        </Row>
      </Form>
      {open && roomType ? (
        <CloudinaryImageManager
          key={roomType.id}
          ownerType="RoomType"
          ownerId={roomType.id}
          title="Ảnh hạng phòng"
        />
      ) : open ? (
        <Alert
          type="info"
          showIcon
          title="Lưu hạng phòng trước để thêm và quản lý ảnh."
          style={{ marginTop: 24 }}
        />
      ) : null}
    </Drawer>
  );
}
