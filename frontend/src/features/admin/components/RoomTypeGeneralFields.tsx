"use client";

import { Col, Form, Input, InputNumber, Row, Switch, Typography } from "antd";
import type { FormInstance } from "antd";
import type { ManagedRoomType, RoomTypeEditorFormValues } from "../types";
import { formatVndInWords } from "../formatVndInWords";

type RoomTypeGeneralFieldsProps = {
  form: FormInstance<RoomTypeEditorFormValues>;
  roomType: ManagedRoomType | null;
};

export default function RoomTypeGeneralFields({
  form,
  roomType,
}: RoomTypeGeneralFieldsProps) {
  const basePricePerNight = Form.useWatch("basePricePerNight", form);
  const priceInWords = formatVndInWords(basePricePerNight);

  return (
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
      <Col xs={24} md={12}>
        <Form.Item label="Giá cơ bản mỗi đêm (VNĐ)">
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
  );
}
