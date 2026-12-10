"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Drawer,
  Dropdown,
  Empty,
  Form,
  InputNumber,
  Modal,
  Select,
  Space,
  Spin,
  Tabs,
  Typography,
} from "antd";
import { DownOutlined } from "@ant-design/icons";
import useSeasonalPricingManagement from "../hooks/useSeasonalPricingManagement";
import type {
  AnnualRatePlan,
  ManagedRoomType,
  RoomRateSeasonInput,
  SeasonalPricingFormValues,
} from "../types";
import { sortDateRanges } from "../dateRanges";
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
        dateRanges: sortDateRanges(season.dateRanges).map((range) => ({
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
  const [detailPlan, setDetailPlan] = useState<AnnualRatePlan | null>(null);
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
    if (!ratePlan || isEditing) return;
    if (draftPlan) {
      form.setFieldsValue(toFormValues(draftPlan, activeRoomTypes));
    } else {
      form.resetFields();
    }
  }, [activeRoomTypes, draftPlan, form, isEditing, ratePlan]);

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
    const seasons: RoomRateSeasonInput[] = values.seasons.map((season) => {
      const dateRanges = season.dateRanges
        .filter((range): range is { startDate: string; endDate: string } =>
          Boolean(range.startDate && range.endDate),
        )
        .map((range) => ({
          startDate: range.startDate,
          endDate: range.endDate,
        }));

      return {
        name: season.name.trim(),
        dateRanges: sortDateRanges(dateRanges),
        roomTypeRates: activeRoomTypes.map((roomType, index) => ({
          roomTypeId: roomType.id,
          pricePerNight: season.roomTypeRates[index]?.pricePerNight ?? 0,
        })),
      };
    });

    await saveDraft(seasons);
  }

  async function activateDraft() {
    if (await publishDraft()) setActiveTab("published");
  }

  function loadYear() {
    if (yearInput !== null && Number.isInteger(yearInput) && yearInput >= 1 && yearInput <= 9998) {
      if (yearInput !== year) {
        setIsEditing(false);
        setDetailPlan(null);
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
              setDetailPlan(null);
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
                <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
                  {draftPlan ? (
                    <AnnualRatePlanOverview
                      plan={draftPlan}
                      roomTypes={activeRoomTypes}
                      compact
                      extra={
                        <Dropdown
                          trigger={["click"]}
                          menu={{
                            items: [
                              { key: "details", label: "Xem chi tiết" },
                              { key: "edit", label: "Chỉnh sửa bản nháp" },
                              { key: "activate", label: "Kích hoạt bản nháp" },
                            ],
                            onClick: ({ key }) => {
                              if (key === "details") setDetailPlan(draftPlan);
                              if (key === "edit") startEditing();
                              if (key === "activate") {
                                Modal.confirm({
                                  title: "Kích hoạt lịch giá này?",
                                  content: `Lịch giá phiên bản ${draftPlan.version} sẽ áp dụng cho đặt phòng mới trong năm ${year}.`,
                                  okText: "Kích hoạt",
                                  cancelText: "Quay lại",
                                  onOk: activateDraft,
                                });
                              }
                            },
                          }}
                        >
                          <Button disabled={isSaving}>Thao tác <DownOutlined /></Button>
                        </Dropdown>
                      }
                    />
                  ) : (
                    <>
                      <Empty
                        description="Chưa có bản nháp cho năm này."
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                      />
                      <Button type="primary" onClick={startEditing}>
                        {publishedPlan ? "Tạo bản nháp từ lịch đang áp dụng" : "Tạo lịch giá nháp"}
                      </Button>
                    </>
                  )}
                </Space>
              ),
            },
            {
              key: "published",
              label: "Đã kích hoạt",
              children: publishedPlan ? (
                <AnnualRatePlanOverview
                  plan={publishedPlan}
                  roomTypes={activeRoomTypes}
                  compact
                  extra={
                    <Space wrap>
                      {publishedPlan.publishedAt ? (
                        <Typography.Text type="secondary">
                          {new Date(publishedPlan.publishedAt).toLocaleDateString("vi-VN")}
                        </Typography.Text>
                      ) : null}
                      <Dropdown
                        trigger={["click"]}
                        menu={{
                          items: [{ key: "details", label: "Xem chi tiết" }],
                          onClick: () => setDetailPlan(publishedPlan),
                        }}
                      >
                        <Button>Thao tác <DownOutlined /></Button>
                      </Dropdown>
                    </Space>
                  }
                />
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
      <Drawer
        title={`Chi tiết lịch giá năm ${year}`}
        open={detailPlan !== null}
        onClose={() => setDetailPlan(null)}
        width="min(960px, 100vw)"
        destroyOnHidden
      >
        {detailPlan ? (
          <AnnualRatePlanOverview plan={detailPlan} roomTypes={activeRoomTypes} />
        ) : null}
      </Drawer>
      <Drawer
        title={`${draftPlan ? "Chỉnh sửa bản nháp" : "Tạo lịch giá nháp"} năm ${year}`}
        open={isEditing}
        onClose={cancelEditing}
        closable={!isSaving}
        maskClosable={!isSaving}
        keyboard={!isSaving}
        width="min(960px, 100vw)"
        destroyOnHidden
      >
        <AnnualRatePlanEditor
          form={form}
          roomTypes={activeRoomTypes}
          year={year}
          isSaving={isSaving}
          onSave={(values) => void save(values)}
          onCancel={cancelEditing}
        />
      </Drawer>
    </div>
  );
}
