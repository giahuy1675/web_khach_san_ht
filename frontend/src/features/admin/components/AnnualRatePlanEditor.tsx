"use client";

import { useState } from "react";
import { Button, Form, Space, Tabs, Typography } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import type { FormInstance } from "antd";
import {
  getSeasonDateRanges,
  seasonNameSuggestions,
} from "../data/seasonNameSuggestions";
import { findDateRangeOverlap } from "../dateRanges";
import type { ManagedRoomType, SeasonalPricingFormValues } from "../types";
import AnnualRateSeasonTab from "./AnnualRateSeasonTab";

type AnnualRatePlanEditorProps = {
  form: FormInstance<SeasonalPricingFormValues>;
  roomTypes: ManagedRoomType[];
  year: number;
  isSaving: boolean;
  onSave: (values: SeasonalPricingFormValues) => void;
  onCancel: () => void;
};

export default function AnnualRatePlanEditor({
  form,
  roomTypes,
  year,
  isSaving,
  onSave,
  onCancel,
}: AnnualRatePlanEditorProps) {
  const [activeSeasonIndex, setActiveSeasonIndex] = useState(0);

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onSave}
    >
      <Form.List
        name="seasons"
        rules={[{
          validator: async (_, seasons: SeasonalPricingFormValues["seasons"] | undefined) => {
            const overlap = findDateRangeOverlap(seasons ?? []);
            if (overlap) {
              throw new Error(
                `Khoảng ngày bị trùng giữa mùa "${overlap.firstSeasonName}" và "${overlap.secondSeasonName}".`,
              );
            }
          },
        }]}
      >
        {(seasonFields, { add: addSeason, remove: removeSeason }, { errors }) => {
          const selectedSeasonIndex = Math.min(
            activeSeasonIndex,
            Math.max(0, seasonFields.length - 1),
          );
          const selectedSeasonKey = String(seasonFields[selectedSeasonIndex]?.key ?? "");

          return (
            <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
              {seasonFields.length > 0 ? (
                <Tabs
                  activeKey={selectedSeasonKey}
                  onChange={(key) => {
                    const index = seasonFields.findIndex((field) => String(field.key) === key);
                    if (index >= 0) setActiveSeasonIndex(index);
                  }}
                  items={seasonFields.map((seasonField, seasonIndex) => ({
                    key: String(seasonField.key),
                    label: `Mùa ${seasonIndex + 1}`,
                    children: <AnnualRateSeasonTab
                      form={form}
                      seasonIndex={seasonField.name}
                      seasonNumber={seasonIndex + 1}
                      year={year}
                      roomTypes={roomTypes}
                      onRemove={() => {
                        removeSeason(seasonField.name);
                        if (selectedSeasonIndex === seasonIndex) {
                          setActiveSeasonIndex(
                            Math.max(0, Math.min(seasonIndex, seasonFields.length - 2)),
                          );
                        } else if (selectedSeasonIndex > seasonIndex) {
                          setActiveSeasonIndex(selectedSeasonIndex - 1);
                        }
                      }}
                    />,
                  }))}
                />
              ) : (
                <Typography.Text type="secondary">Chưa có mùa giá.</Typography.Text>
              )}

              <Button
                type="dashed"
                block
                icon={<PlusOutlined />}
                onClick={() => {
                  const newSeasonIndex = seasonFields.length;
                  const existingNames = seasonFields.map(
                    (field) => form.getFieldValue(["seasons", field.name, "name"]),
                  );
                  const defaultName = seasonNameSuggestions.find(
                    (suggestion) => !existingNames.includes(suggestion.value),
                  )?.value ?? `Mùa ${newSeasonIndex + 1}`;
                  addSeason({
                    name: defaultName,
                    dateRanges: getSeasonDateRanges(defaultName, year),
                    roomTypeRates: roomTypes.map((roomType) => ({
                      pricePerNight: roomType.basePricePerNight,
                    })),
                  });
                  setActiveSeasonIndex(newSeasonIndex);
                }}
              >
                Thêm mùa giá
              </Button>
              <Form.ErrorList errors={errors} />
            </Space>
          );
        }}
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
