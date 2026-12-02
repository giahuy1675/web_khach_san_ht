"use client";

import { Button, Checkbox, Col, Form, Input, InputNumber, Row, Select } from "antd";
import type { FormInstance } from "antd";
import type {
  AvailableRoomType,
  CreateBookingFormValues,
} from "../types";

type CreateBookingFieldsProps = {
  form: FormInstance<CreateBookingFormValues>;
  today: string;
  initialDates: Pick<CreateBookingFormValues, "checkInDate" | "checkOutDate">;
  availableRoomTypes: AvailableRoomType[];
  isSearching: boolean;
  onSearchAvailability: () => void;
  onFinish: (values: CreateBookingFormValues) => void;
  onValuesChange: (changedValues: Partial<CreateBookingFormValues>) => void;
};

export default function CreateBookingFields({
  form,
  today,
  initialDates,
  availableRoomTypes,
  isSearching,
  onSearchAvailability,
  onFinish,
  onValuesChange,
}: CreateBookingFieldsProps) {
  return (
    <Form
      id="create-booking-form"
      form={form}
      initialValues={{
        ...initialDates,
        adults: 1,
        children: 0,
        petsIncluded: false,
      }}
      layout="vertical"
      onFinish={onFinish}
      onValuesChange={onValuesChange}
    >
      <Row gutter={[16, 0]}>
        <Col xs={24} md={12}>
          <Form.Item
            label="Họ tên khách"
            name="guestFullName"
            rules={[
              { required: true, whitespace: true, message: "Vui lòng nhập họ tên khách." },
              { max: 200, message: "Họ tên tối đa 200 ký tự." },
            ]}
          >
            <Input maxLength={200} autoComplete="name" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="Số điện thoại"
            name="guestPhoneNumber"
            rules={[
              { required: true, whitespace: true, message: "Vui lòng nhập số điện thoại." },
              { max: 30, message: "Số điện thoại tối đa 30 ký tự." },
            ]}
          >
            <Input maxLength={30} autoComplete="tel" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="Email (không bắt buộc)"
            name="guestEmail"
            rules={[
              { type: "email", message: "Email không đúng định dạng." },
              { max: 256, message: "Email tối đa 256 ký tự." },
            ]}
          >
            <Input maxLength={256} autoComplete="email" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="Người lớn"
            name="adults"
            rules={[{ required: true, type: "number", min: 1, message: "Ít nhất 1 người lớn." }]}
          >
            <InputNumber min={1} max={20} precision={0} style={{ width: "100%" }} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="Ngày nhận phòng"
            name="checkInDate"
            rules={[
              { required: true, message: "Vui lòng chọn ngày nhận phòng." },
              {
                validator: (_, value: string | undefined) =>
                  !value || value >= today
                    ? Promise.resolve()
                    : Promise.reject(new Error("Ngày nhận phòng không thể ở quá khứ.")),
              },
            ]}
          >
            <Input type="date" min={today} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="Ngày trả phòng"
            name="checkOutDate"
            dependencies={["checkInDate"]}
            rules={[
              { required: true, message: "Vui lòng chọn ngày trả phòng." },
              {
                validator: (_, value: string | undefined) => {
                  const checkInDate = form.getFieldValue("checkInDate");
                  return !value || !checkInDate || value > checkInDate
                    ? Promise.resolve()
                    : Promise.reject(new Error("Ngày trả phòng phải sau ngày nhận phòng."));
                },
              },
            ]}
          >
            <Input type="date" min={today} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="Trẻ em"
            name="children"
            rules={[{ required: true, type: "number", min: 0, message: "Số trẻ em không hợp lệ." }]}
          >
            <InputNumber min={0} max={20} precision={0} style={{ width: "100%" }} />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item name="petsIncluded" valuePropName="checked">
            <Checkbox>Có mang theo thú cưng</Checkbox>
          </Form.Item>
        </Col>
        <Col span={24}>
          <Button
            block
            loading={isSearching}
            style={{ marginBottom: 16 }}
            onClick={onSearchAvailability}
          >
            Kiểm tra hạng phòng trống
          </Button>
        </Col>
        <Col span={24}>
          <Form.Item
            label="Hạng phòng"
            name="roomTypeId"
            rules={[{ required: true, message: "Vui lòng kiểm tra và chọn hạng phòng." }]}
          >
            <Select
              disabled={availableRoomTypes.length === 0}
              placeholder="Kiểm tra phòng trống trước"
              options={availableRoomTypes.map((roomType) => ({
                value: roomType.roomTypeId,
                label: `${roomType.name} · còn ${roomType.availableRooms} phòng · ${roomType.totalPrice.toLocaleString("vi-VN")} ₫/${roomType.nights} đêm`,
              }))}
            />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item
            label="Yêu cầu đặc biệt (không bắt buộc)"
            name="specialRequests"
            rules={[{ max: 1000, message: "Yêu cầu đặc biệt tối đa 1.000 ký tự." }]}
          >
            <Input.TextArea rows={2} maxLength={1000} showCount />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}
