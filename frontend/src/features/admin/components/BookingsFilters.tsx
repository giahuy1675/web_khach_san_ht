"use client";

import { Button, DatePicker, Input, Select, Space } from "antd";
import { bookingStatusLabels } from "../bookingStatuses";
import type { BookingDateRange, BookingStatus } from "../types";
import styles from "./RoomTypesManagement.module.css";

type BookingsFiltersProps = {
  searchInput: string;
  statusFilter?: BookingStatus;
  datePickerKey: number;
  onSearchChange: (value: string) => void;
  onStatusChange: (status?: BookingStatus) => void;
  onCheckInRangeChange: (range: BookingDateRange) => void;
  onCheckOutRangeChange: (range: BookingDateRange) => void;
  onClear: () => void;
};

export default function BookingsFilters({
  searchInput,
  statusFilter,
  datePickerKey,
  onSearchChange,
  onStatusChange,
  onCheckInRangeChange,
  onCheckOutRangeChange,
  onClear,
}: BookingsFiltersProps) {
  return (
    <Space wrap>
      <Input.Search
        allowClear
        className={styles.search}
        placeholder="Tìm mã, tên hoặc số điện thoại"
        aria-label="Tìm đặt phòng"
        value={searchInput}
        onChange={(event) => onSearchChange(event.target.value)}
      />
      <Select
        allowClear
        aria-label="Lọc theo trạng thái đặt phòng"
        placeholder="Tất cả trạng thái"
        value={statusFilter}
        onChange={onStatusChange}
        options={Object.entries(bookingStatusLabels).map(([value, label]) => ({ value, label }))}
        style={{ width: 190 }}
      />
      <DatePicker.RangePicker
        key={`check-in-${datePickerKey}`}
        aria-label="Lọc theo ngày nhận phòng"
        format="DD/MM/YYYY"
        onChange={(dates) => {
          onCheckInRangeChange(
            dates && (dates[0] || dates[1])
              ? [dates[0]?.format("YYYY-MM-DD") ?? "", dates[1]?.format("YYYY-MM-DD") ?? ""]
              : null,
          );
        }}
        placeholder={["Nhận phòng từ", "đến"]}
        style={{ width: 270 }}
      />
      <DatePicker.RangePicker
        key={`check-out-${datePickerKey}`}
        aria-label="Lọc theo ngày trả phòng"
        format="DD/MM/YYYY"
        onChange={(dates) => {
          onCheckOutRangeChange(
            dates && (dates[0] || dates[1])
              ? [dates[0]?.format("YYYY-MM-DD") ?? "", dates[1]?.format("YYYY-MM-DD") ?? ""]
              : null,
          );
        }}
        placeholder={["Trả phòng từ", "đến"]}
        style={{ width: 270 }}
      />
      <Button onClick={onClear}>Xóa bộ lọc</Button>
    </Space>
  );
}
