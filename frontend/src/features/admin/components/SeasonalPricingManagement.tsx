"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Empty,
  Form,
  InputNumber,
  Popconfirm,
  Select,
  Space,
  Spin,
  Tabs,
  Typography,
} from "antd";
import useSeasonalPricingManagement from "../hooks/useSeasonalPricingManagement";
import type {
  AnnualRatePlan,
  ManagedRoomType,
  RoomRateSeasonInput,
  SeasonalPricingFormValues,
} from "../types";
import AnnualRatePlanEditor from "./AnnualRatePlanEditor";
import AnnualRatePlanOverview from "./AnnualRatePlanOverview";
import styles from "./SeasonalPricingManagement.module.css";

function toFormValues(
  plan: AnnualRatePlan,
  roomTypes: ManagedRoomType[],
): SeasonalPricingFormValues {
  return {
    seasons: plan.seasons.map((season) => {
      const ratesByRoomType = new Map(
        season.roomTypeRates.map((rate) => [rate.roomTypeId, rate.pricePerNight]),
      );
      return {
        name: season.name,
        dateRanges: season.dateRanges.map((range) => ({
          startDate: range.startDate,
          endDate: range.endDate,
        })),
        roomTypeRates: roomTypes.map((roomType) => ({
          pricePerNight: ratesByRoomType.get(roomType.id),
        })),
      };
    }),
  };
}

function createDefaultFormValues(
  year: number,
  roomTypes: ManagedRoomType[],
): SeasonalPricingFormValues {
  const yearText = String(year).padStart(4, "0");
  return {
    seasons: [
      {
        name: "Ngày thường",
        dateRanges: [{ startDate: `${yearText}-01-01`, endDate: `${yearText}-12-31` }],
        roomTypeRates: roomTypes.map((roomType) => ({
          pricePerNight: roomType.basePricePerNight,
        })),
      },
    ],
  };
}

export default function SeasonalPricingManagement() {
  const {
    year,
    setYear,
    ratePlan,
    summaries,
    roomTypes,
    isLoading,
    isSaving,
    retry,
    saveDraft,
    publishDraft,
  } = useSeasonalPricingManagement();
  const [form] = Form.useForm<SeasonalPricingFormValues>();
  const [yearInput, setYearInput] = useState<number | null>(year);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("draft");
  const activeRoomTypes = useMemo(
    () => roomTypes.filter((roomType) => roomType.isActive),
    [roomTypes],
  );
  const publishedPlan = ratePlan?.publishedPlan ?? null;
  const draftPlan = ratePlan?.draftPlan ?? null;
  const currentYear = new Date().getFullYear();
  const yearOptions = [...new Set([
    currentYear,
    currentYear + 1,
    year,
    ...summaries.map((summary) => summary.year),
  ])]
    .sort((first, second) => first - second)
    .map((optionYear) => ({
      value: optionYear,
      label: `${optionYear}${summaries.some((summary) => summary.year === optionYear) ? " · đã có lịch" : ""}`,
    }));

  useEffect(() => {
    if (!ratePlan) return;
    if (draftPlan) {
      form.setFieldsValue(toFormValues(draftPlan, activeRoomTypes));
    } else {
      form.resetFields();
    }
  }, [activeRoomTypes, draftPlan, form, ratePlan]);

  function startEditing() {
    const sourcePlan = draftPlan ?? publishedPlan;
    form.setFieldsValue(
      sourcePlan
        ? toFormValues(sourcePlan, activeRoomTypes)
        : createDefaultFormValues(year, activeRoomTypes),
    );
    setIsEditing(true);
  }

  function cancelEditing() {
    if (draftPlan) {
      form.setFieldsValue(toFormValues(draftPlan, activeRoomTypes));
    } else {
      form.resetFields();
    }
    setIsEditing(false);
  }

  async function save(values: SeasonalPricingFormValues) {
    const seasons: RoomRateSeasonInput[] = values.seasons.map((season) => ({
      name: season.name.trim(),
      dateRanges: season.dateRanges
        .filter((range): range is { startDate: string; endDate: string } =>
          Boolean(range.startDate && range.endDate),
        )
        .map((range) => ({
          startDate: range.startDate,
          endDate: range.endDate,
        })),
      roomTypeRates: activeRoomTypes.map((roomType, index) => ({
        roomTypeId: roomType.id,
        pricePerNight: season.roomTypeRates[index]?.pricePerNight ?? 0,
      })),
    }));

    if (await saveDraft(seasons)) {
      setIsEditing(false);
      setActiveTab("draft");
    }
  }

  async function activateDraft() {
    if (await publishDraft()) setActiveTab("published");
  }

  function loadYear() {
    if (yearInput !== null && Number.isInteger(yearInput) && yearInput >= 1 && yearInput <= 9998) {
      if (yearInput !== year) {
        setIsEditing(false);
        setActiveTab("draft");
      }
      setYear(yearInput);
    }
  }

  if (isLoading) {
    return (
      <div className={styles.loading} aria-live="polite">
        <Spin tip="Đang tải lịch giá..." />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <Space wrap>
          <Typography.Text strong>Năm áp dụng</Typography.Text>
          <Select
            value={year}
            style={{ minWidth: 180 }}
            options={yearOptions}
            onChange={(value: number) => {
              setIsEditing(false);
              setActiveTab("draft");
              setYearInput(value);
              setYear(value);
            }}
          />
          <InputNumber
            min={1}
            max={9998}
            precision={0}
            value={yearInput}
            onChange={setYearInput}
            onPressEnter={loadYear}
            aria-label="Nhập năm cần quản lý"
          />
          <Button onClick={loadYear} loading={isLoading}>Tải năm</Button>
          <Button onClick={retry}>Tải lại</Button>
        </Space>
      </div>

      <Card title={`Giá phòng năm ${year}`}>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key)}
          items={[
            {
              key: "draft",
              label: "Bản nháp",
              children: (
                <Space direction="vertical" size="middle" style={{ width: "100%" }}>
                  {isEditing ? (
                    <AnnualRatePlanEditor
                      form={form}
                      roomTypes={activeRoomTypes}
                      isSaving={isSaving}
                      onSave={(values) => void save(values)}
                      onCancel={cancelEditing}
                    />
                  ) : (
                    <>
                      {draftPlan ? (
                        <AnnualRatePlanOverview plan={draftPlan} roomTypes={activeRoomTypes} />
                      ) : (
                        <Empty
                          description="Chưa có bản nháp cho năm này."
                          image={Empty.PRESENTED_IMAGE_SIMPLE}
                        />
                      )}
                      <Space wrap>
                        <Button type="primary" onClick={startEditing}>
                          {draftPlan
                            ? "Tiếp tục chỉnh sửa bản nháp"
                            : publishedPlan
                              ? "Tạo bản nháp từ lịch đang áp dụng"
                              : "Tạo lịch giá nháp"}
                        </Button>
                        {draftPlan ? (
                          <Popconfirm
                            title="Kích hoạt lịch giá này?"
                            description={`Lịch giá phiên bản ${draftPlan.version} sẽ áp dụng cho đặt phòng mới trong năm ${year}.`}
                            okText="Kích hoạt"
                            cancelText="Quay lại"
                            okButtonProps={{ loading: isSaving }}
                            onConfirm={() => void activateDraft()}
                          >
                            <Button type="primary" disabled={isSaving}>
                              Kích hoạt bản nháp
                            </Button>
                          </Popconfirm>
                        ) : null}
                      </Space>
                    </>
                  )}
                </Space>
              ),
            },
            {
              key: "published",
              label: "Đã kích hoạt",
              children: publishedPlan ? (
                <AnnualRatePlanOverview plan={publishedPlan} roomTypes={activeRoomTypes} />
              ) : (
                <Empty
                  description="Chưa có lịch giá được kích hoạt cho năm này."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
