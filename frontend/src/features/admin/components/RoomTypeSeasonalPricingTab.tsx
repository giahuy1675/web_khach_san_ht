"use client";

import { Alert, Button, Card, Empty, Select, Space, Spin, Tag, Typography } from "antd";
import { sortDateRanges } from "../dateRanges";
import useRoomTypeSeasonalPricing from "../hooks/useRoomTypeSeasonalPricing";

type RoomTypeSeasonalPricingTabProps = {
  roomTypeId: number | null;
};

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

function formatDate(value: string): string {
  return value.split("-").reverse().join("/");
}

export default function RoomTypeSeasonalPricingTab({
  roomTypeId,
}: RoomTypeSeasonalPricingTabProps) {
  const {
    years,
    selectedYear,
    setSelectedYear,
    plan,
    error,
    isLoading,
    retry,
  } = useRoomTypeSeasonalPricing();

  if (roomTypeId === null) {
    return <Alert type="info" showIcon title="Lưu hạng phòng trước để xem giá theo mùa." />;
  }

  if (isLoading) {
    return <Spin tip="Đang tải giá theo mùa..." />;
  }

  if (error) {
    return (
      <Alert
        type="error"
        showIcon
        title="Không thể tải giá theo mùa"
        description={error}
        action={<Button size="small" type="link" onClick={retry}>Thử lại</Button>}
      />
    );
  }

  if (years.length === 0) {
    return (
      <Empty
        description="Chưa có lịch giá theo mùa nào được kích hoạt."
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    );
  }

  return (
    <Space direction="vertical" size="middle" style={{ width: "100%" }}>
      <Space wrap>
        <Typography.Text strong>Năm giá đang xem</Typography.Text>
        <Select
          aria-label="Năm giá theo mùa"
          value={selectedYear ?? undefined}
          style={{ minWidth: 140 }}
          options={years.map((year) => ({ value: year, label: String(year) }))}
          onChange={setSelectedYear}
        />
        <Typography.Text type="secondary">Chỉ hiển thị lịch đã kích hoạt.</Typography.Text>
      </Space>
      {plan?.seasons.length ? (
        plan.seasons.map((season) => {
          const rate = season.roomTypeRates.find((item) => item.roomTypeId === roomTypeId);
          return (
            <Card key={season.id} size="small" title={season.name}>
              <Space wrap style={{ marginBottom: 12 }}>
                {sortDateRanges(season.dateRanges).map((range) => (
                  <Tag key={`${range.startDate}:${range.endDate}`}>
                    {formatDate(range.startDate)} – {formatDate(range.endDate)}
                  </Tag>
                ))}
              </Space>
              <div>
                <Typography.Text type="secondary">Giá hạng phòng này: </Typography.Text>
                <Typography.Text strong>
                  {rate ? `${currencyFormatter.format(rate.pricePerNight)} / đêm` : "Chưa được thiết lập"}
                </Typography.Text>
              </div>
            </Card>
          );
        })
      ) : (
        <Empty
          description={`Năm ${selectedYear} chưa có lịch giá đã kích hoạt.`}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      )}
    </Space>
  );
}
