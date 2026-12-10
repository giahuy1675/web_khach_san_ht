"use client";

import dayjs, { type Dayjs } from "dayjs";
import {
  AutoComplete,
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Row,
  Typography,
} from "antd";
import { MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";
import type { FormInstance } from "antd";
import {
  getSeasonDateRanges,
  seasonNameSuggestions,
} from "../data/seasonNameSuggestions";
import { formatVndInWords } from "../formatVndInWords";
import type { ManagedRoomType, SeasonalPricingFormValues } from "../types";

type AnnualRateSeasonTabProps = {
  form: FormInstance<SeasonalPricingFormValues>;
  seasonIndex: number;
  seasonNumber: number;
  year: number;
  roomTypes: ManagedRoomType[];
  onRemove: () => void;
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

export default function AnnualRateSeasonTab({
  form,
  seasonIndex,
  seasonNumber,
  year,
  roomTypes,
  onRemove,
}: AnnualRateSeasonTabProps) {
  return (
    <Card
      title={`Mùa ${seasonNumber}`}
      extra={
        <Button
          danger
          type="text"
          icon={<MinusCircleOutlined />}
          onClick={onRemove}
        >
          Xóa mùa
        </Button>
      }
    >
      <Form.Item
        label="Tên mùa"
        name={[seasonIndex, "name"]}
        rules={[{
          required: true,
          whitespace: true,
          message: "Vui lòng nhập tên mùa.",
        }]}
      >
        <AutoComplete
          options={seasonNameSuggestions}
          style={{ width: "100%" }}
          onSelect={(value: string) => {
            form.setFieldValue(
              ["seasons", seasonIndex, "dateRanges"],
              getSeasonDateRanges(value, year),
            );
          }}
        >
          <Input maxLength={100} placeholder="Chọn hoặc nhập tên mùa" />
        </AutoComplete>
      </Form.Item>

      <div>
        <strong>Khoảng ngày áp dụng</strong>
        <Form.List name={[seasonIndex, "dateRanges"]}>
          {(rangeFields, { add: addRange, remove: removeRange }) => (
            <div style={{ marginTop: 8 }}>
              {rangeFields.map((rangeField) => (
                <Row gutter={12} align="middle" key={rangeField.key} style={{ marginBottom: 8 }}>
                  <Col xs={10} md={8}>
                    <Form.Item
                      label="Từ ngày"
                      name={[rangeField.name, "startDate"]}
                      style={{ marginBottom: 0 }}
                      getValueProps={(value?: string) => ({
                        value: value ? dayjs(value) : null,
                      })}
                      normalize={(value: Dayjs | null) => value?.format("YYYY-MM-DD")}
                    >
                      <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
                    </Form.Item>
                  </Col>
                  <Col xs={10} md={8}>
                    <Form.Item
                      label="Đến ngày"
                      name={[rangeField.name, "endDate"]}
                      style={{ marginBottom: 0 }}
                      getValueProps={(value?: string) => ({
                        value: value ? dayjs(value) : null,
                      })}
                      normalize={(value: Dayjs | null) => value?.format("YYYY-MM-DD")}
                    >
                      <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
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
            </div>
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
                  seasonIndex={seasonIndex}
                  rateIndex={rateIndex}
                  label={roomType.name}
                />
              </Col>
            ))}
          </Row>
        )}
      </div>
    </Card>
  );
}
