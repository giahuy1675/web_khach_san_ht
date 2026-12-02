"use client";

import { useState } from "react";
import { Button, Tag } from "antd";
import type { TableProps } from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { bookingStatusColors, bookingStatusLabels } from "../bookingStatuses";
import type { BookingStatus, ManagedBooking, ManagedBookingRoom } from "../types";
import BookingDetails from "./BookingDetails";
import AdminTable from "./AdminTable";

type BookingsTableProps = {
  bookings: ManagedBooking[];
  allBookings: ManagedBooking[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  onPageChange: (page: number, pageSize: number) => void;
  isLoading: boolean;
  isSaving: boolean;
  onAssignRoom: (booking: ManagedBooking, room: ManagedBookingRoom) => void;
  onChangeStatus: (
    booking: ManagedBooking,
    status: "Confirmed" | "Cancelled" | "CheckedIn" | "CheckedOut",
  ) => void;
};

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("vi-VN");
}

export default function BookingsTable({
  bookings,
  allBookings,
  totalCount,
  pageNumber,
  pageSize,
  onPageChange,
  isLoading,
  isSaving,
  onAssignRoom,
  onChangeStatus,
}: BookingsTableProps) {
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null);
  const selectedBooking = allBookings.find((booking) => booking.id === selectedBookingId) ?? null;
  const columns: TableProps<ManagedBooking>["columns"] = [
    { title: "Mã đặt phòng", dataIndex: "bookingCode", key: "bookingCode", width: 140 },
    {
      title: "Khách hàng",
      dataIndex: "guestName",
      key: "guestName",
      render: (name: string, booking) => (
        <div>
          <strong>{name}</strong>
          <div>{booking.guestPhoneNumber}</div>
        </div>
      ),
    },
    {
      title: "Ngày lưu trú",
      key: "dates",
      width: 190,
      render: (_value: unknown, booking) => (
        <span>
          {formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)}
        </span>
      ),
    },
    {
      title: "Số phòng",
      key: "roomCount",
      width: 100,
      render: (_value: unknown, booking) => booking.rooms.length,
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalAmount",
      key: "totalAmount",
      render: (amount: number) => currencyFormatter.format(amount),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status: BookingStatus) => (
        <Tag color={bookingStatusColors[status]}>{bookingStatusLabels[status]}</Tag>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 130,
      render: (_value: unknown, booking) => (
        <Button
          aria-label={`Xem chi tiết đặt phòng ${booking.bookingCode}`}
          icon={<EyeOutlined />}
          type="link"
          onClick={() => setSelectedBookingId(booking.id)}
        >
          Chi tiết
        </Button>
      ),
    },
  ];

  return (
    <>
      <AdminTable<ManagedBooking>
        columns={columns}
        childrenColumnName="_tableChildren"
        dataSource={bookings}
        loading={isLoading}
        serverPagination={{
          current: pageNumber,
          pageSize,
          total: totalCount,
          onChange: onPageChange,
        }}
        rowKey="id"
        scroll={{ x: "max-content" }}
        style={{ width: "100%" }}
        locale={{ emptyText: "Không có đặt phòng phù hợp." }}
      />
      <BookingDetails
        booking={selectedBooking}
        isSaving={isSaving}
        onClose={() => setSelectedBookingId(null)}
        onAssignRoom={onAssignRoom}
        onChangeStatus={onChangeStatus}
      />
    </>
  );
}
