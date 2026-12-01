"use client";

import { useEffect } from "react";
import { Alert, Col, Form, Input, InputNumber, Modal, Row, Switch, Typography } from "antd";
import type { ManagedRoomType, RoomTypeInput, RoomTypeUpdateInput } from "../types";
import { formatVndInWords } from "../formatVndInWords";

type RoomTypeFormValues = RoomTypeInput & { isActive: boolean };

type RoomTypeEditorModalProps = {
  open: boolean;
  roomType: ManagedRoomType | null;
  isSaving: boolean;
  errorMessage: string;
  onCancel: () => void;
  onSubmit: (input: RoomTypeFormValues) => Promise<boolean>;
};

export default function RoomTypeEditorModal({
  open,
  roomType,
  isSaving,
  errorMessage,
  onCancel,
  onSubmit,
}: RoomTypeEditorModalProps) {
  const [form] = Form.useForm<RoomTypeFormValues>();
  const basePricePerNight = Form.useWatch("basePricePerNight", form);
  const priceInWords = formatVndInWords(basePricePerNight);

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue({
      code: roomType?.code ?? "",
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
    });
  }, [form, open, roomType]);

  function submit(values: RoomTypeFormValues) {
    const input: RoomTypeUpdateInput = {
      ...values,
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description.trim(),
      bedType: values.bedType.trim(),
      viewType: values.viewType.trim(),
    };
    void onSubmit(input);
  }

  return (
    <Modal
      title={roomType ? "Cập nhật hạng phòng" : "Thêm hạng phòng"}
      open={open}
      width="min(94vw, 960px)"
      okText="Lưu"
      cancelText="Hủy"
      onCancel={onCancel}
      onOk={() => form.submit()}
      okButtonProps={{ loading: isSaving }}
      destroyOnHidden
    >
      {errorMessage ? <Alert type="error" showIcon message={errorMessage} style={{ marginBottom: 16 }} /> : null}
      <Form form={form} layout="vertical" onFinish={submit}>
        <Row gutter={[16, 0]}>
          <Col xs={24} md={12}>
            <Form.Item label="Mã hạng phòng" name="code" rules={[{ required: true }, { max: 64 }]}>
              <Input maxLength={64} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Tên hạng phòng" name="name" rules={[{ required: true }, { max: 200 }]}>
              <Input maxLength={200} />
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
    </Modal>
  );
}
