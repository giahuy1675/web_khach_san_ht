"use client";

import { Button, Card, Col, Form, Input, InputNumber, Row, Space, Typography } from "antd";
import { MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";
import type { FormInstance } from "antd";
import { formatVndInWords } from "../formatVndInWords";
import type { ManagedRoomType, SeasonalPricingFormValues } from "../types";

type AnnualRatePlanEditorProps = {
  form: FormInstance<SeasonalPricingFormValues>;
  roomTypes: ManagedRoomType[];
  isSaving: boolean;
  onSave: (values: SeasonalPricingFormValues) => void;
  onCancel: () => void;
};

type RoomTypeRateFieldProps = {
  form: FormInstance<SeasonalPricingFormValues>;
  seasonIndex: number;
  rateIndex: number;
  label: string;
};

function RoomTypeRateField({ form, seasonIndex, rateIndex, label }: RoomTypeRateFieldProps) {
  const name: [number, "roomTypeRates", number, "pricePerNight"] = [
    seasonIndex,
    "roomTypeRates",
    rateIndex,
    "pricePerNight",
  ];
  const fullName: ["seasons", number, "roomTypeRates", number, "pricePerNight"] = [
    "seasons",
    seasonIndex,
    "roomTypeRates",
    rateIndex,
    "pricePerNight",
  ];

  return (
    <Form.Item noStyle shouldUpdate>
      {() => {
        const fieldValue: unknown = form.getFieldValue(fullName);
        const price = typeof fieldValue === "number" ? fieldValue : undefined;
        const priceInWords = formatVndInWords(price);

        return (
          <Form.Item
            label={label}
            name={name}
            extra={
              priceInWords ? (
                <Typography.Text type="secondary">Bằng chữ: {priceInWords}</Typography.Text>
              ) : null
            }
          >
            <InputNumber<number>
              min={0}
              max={1_000_000_000}
              precision={0}
              style={{ width: "100%" }}
              placeholder="Nhập giá / đêm"
              formatter={(value) => `${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
              parser={(value) => Number(value?.replace(/\./g, "") ?? "")}
            />
          </Form.Item>
        );
      }}
    </Form.Item>
  );
}

export default function AnnualRatePlanEditor({
  form,
  roomTypes,
  isSaving,
  onSave,
  onCancel,
}: AnnualRatePlanEditorProps) {
  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onSave}
    >
      <Form.List name="seasons">
        {(seasonFields, { add: addSeason, remove: removeSeason }) => (
          <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
            {seasonFields.map((seasonField, seasonIndex) => (
              <Card
                key={seasonField.key}
                title={`Mùa ${seasonIndex + 1}`}
                extra={
                  <Button
                    danger
                    type="text"
                    icon={<MinusCircleOutlined />}
                    onClick={() => removeSeason(seasonField.name)}
                  >
                    Xóa mùa
                  </Button>
                }
              >
                <Form.Item
                  label="Tên mùa"
                  name={[seasonField.name, "name"]}
                  rules={[{ required: true, whitespace: true, message: "Vui lòng nhập tên mùa." }]}
                >
                  <Input maxLength={100} placeholder="Ví dụ: Ngày thường, Lễ, Tết" />
                </Form.Item>

                <div>
                  <strong>Khoảng ngày áp dụng</strong>
                  <Form.List name={[seasonField.name, "dateRanges"]}>
                    {(rangeFields, { add: addRange, remove: removeRange }) => (
                      <Space orientation="vertical" style={{ width: "100%", marginTop: 8 }}>
                        {rangeFields.map((rangeField) => (
                          <Row gutter={12} align="middle" key={rangeField.key}>
                            <Col xs={10} md={8}>
                              <Form.Item
                                label="Từ ngày"
                                name={[rangeField.name, "startDate"]}
                                style={{ marginBottom: 0 }}
                              >
                                <Input type="date" />
                              </Form.Item>
                            </Col>
                            <Col xs={10} md={8}>
                              <Form.Item
                                label="Đến ngày"
                                name={[rangeField.name, "endDate"]}
                                style={{ marginBottom: 0 }}
                              >
                                <Input type="date" />
                              </Form.Item>
                            </Col>
                            <Col xs={4} md={8}>
                              <Button
                                danger
                                type="text"
                                aria-label="Xóa khoảng ngày"
                                icon={<MinusCircleOutlined />}
                                onClick={() => removeRange(rangeField.name)}
                              />
                            </Col>
                          </Row>
                        ))}
                        <Button
                          type="dashed"
                          icon={<PlusOutlined />}
                          onClick={() => addRange({ startDate: "", endDate: "" })}
                        >
                          Thêm khoảng ngày
                        </Button>
                      </Space>
                    )}
                  </Form.List>
                </div>

                <div style={{ marginTop: 20 }}>
                  <strong>Giá theo hạng phòng</strong>
                  {roomTypes.length === 0 ? (
                    <p>Chưa có hạng phòng đang kinh doanh.</p>
                  ) : (
                    <Row gutter={[16, 0]} style={{ marginTop: 12 }}>
                      {roomTypes.map((roomType, rateIndex) => (
                        <Col xs={24} md={12} key={roomType.id}>
                          <RoomTypeRateField
                            form={form}
                            seasonIndex={seasonField.name}
                            rateIndex={rateIndex}
                            label={roomType.name}
                          />
                        </Col>
                      ))}
                    </Row>
                  )}
                </div>
              </Card>
            ))}

            <Button
              type="dashed"
              block
              icon={<PlusOutlined />}
              onClick={() =>
                addSeason({
                  name: `Mùa ${seasonFields.length + 1}`,
                  dateRanges: [],
                  roomTypeRates: roomTypes.map((roomType) => ({
                    pricePerNight: roomType.basePricePerNight,
                  })),
                })
              }
            >
              Thêm mùa giá
            </Button>
          </Space>
        )}
      </Form.List>

      <Space style={{ marginTop: 20 }}>
        <Button type="primary" htmlType="submit" loading={isSaving}>
          Lưu bản nháp
        </Button>
        <Button onClick={onCancel} disabled={isSaving}>
          Hủy chỉnh sửa
        </Button>
      </Space>
    </Form>
  );
}
