"use client";

import type { ReactNode } from "react";
import { Card, Empty, Space, Tag, Typography } from "antd";
import { sortDateRanges } from "../dateRanges";
import type { AnnualRatePlan, ManagedRoomType } from "../types";

type AnnualRatePlanOverviewProps = {
  plan: AnnualRatePlan;
  roomTypes: ManagedRoomType[];
  compact?: boolean;
  extra?: ReactNode;
};

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

function formatDate(value: string): string {
  return value.split("-").reverse().join("/");
}

export default function AnnualRatePlanOverview({
  plan,
  roomTypes,
  compact = false,
  extra,
}: AnnualRatePlanOverviewProps) {
  return (
    <Card
      title={`Phiên bản ${plan.version}`}
      extra={extra ?? (plan.publishedAt ? new Date(plan.publishedAt).toLocaleDateString("vi-VN") : null)}
    >
      <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
        {plan.seasons.map((season) => {
          const rates = new Map(
            season.roomTypeRates.map((rate) => [rate.roomTypeId, rate.pricePerNight]),
          );
          return (
            <Card key={season.id} size="small" title={season.name}>
              <Space wrap style={{ marginBottom: compact ? 0 : 12 }}>
                {sortDateRanges(season.dateRanges).map((range) => (
                  <Tag key={`${range.startDate}:${range.endDate}`}>
                    {formatDate(range.startDate)} – {formatDate(range.endDate)}
                  </Tag>
                ))}
              </Space>
              {compact ? null : roomTypes.length === 0 ? (
                <Empty description="Chưa có hạng phòng đang kinh doanh." image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : (
                <div
                  style={{
                    display: "grid",
                    gap: 12,
                    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                  }}
                >
                  {roomTypes.map((roomType) => {
                    const price = rates.get(roomType.id);
                    return (
                      <div key={roomType.id}>
                        <Typography.Text type="secondary">{roomType.name}</Typography.Text>
                        <div>
                          <strong>
                            {price === undefined ? "Chưa có giá" : currencyFormatter.format(price)}
                          </strong>
                          <Typography.Text type="secondary"> / đêm</Typography.Text>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          );
        })}
      </Space>
    </Card>
  );
}
