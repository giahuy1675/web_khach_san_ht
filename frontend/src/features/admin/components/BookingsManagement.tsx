"use client";

import { useMemo, useState } from "react";
import { Alert, Button, Input, Select, Space } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import useBookingsManagement from "../hooks/useBookingsManagement";
import { bookingStatusLabels } from "../bookingStatuses";
import type { BookingStatus, ManagedBooking, ManagedBookingRoom, ManagedRoom } from "../types";
import BookingRoomAssignmentModal from "./BookingRoomAssignmentModal";
import BookingsTable from "./BookingsTable";
import styles from "./RoomTypesManagement.module.css";

type AssignmentState = {
  booking: ManagedBooking;
  bookingRoom: ManagedBookingRoom;
  rooms: ManagedRoom[];
};

export default function BookingsManagement() {
  const {
    bookings,
    isLoading,
    isSaving,
    errorMessage,
    successMessage,
    retry,
    loadAssignableRooms,
    changeBookingStatus,
    assignBookingRoom,
  } = useBookingsManagement();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus>();
  const [assignment, setAssignment] = useState<AssignmentState | null>(null);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return bookings.filter((booking) => {
      const matchesSearch = !term
        || booking.bookingCode.toLocaleLowerCase().includes(term)
        || booking.guestName.toLocaleLowerCase().includes(term)
        || booking.guestPhoneNumber.toLocaleLowerCase().includes(term);
      return matchesSearch && (!statusFilter || booking.status === statusFilter);
    });
  }, [bookings, search, statusFilter]);

  async function openAssignment(booking: ManagedBooking, bookingRoom: ManagedBookingRoom) {
    setAssignment({ booking, bookingRoom, rooms: [] });
    setIsLoadingRooms(true);
    const rooms = await loadAssignableRooms(booking.id, bookingRoom.id);
    setAssignment((current) =>
      current?.bookingRoom.id === bookingRoom.id ? { ...current, rooms } : current,
    );
    setIsLoadingRooms(false);
  }

  async function saveAssignment(roomId: number) {
    if (!assignment) return false;
    return assignBookingRoom(assignment.booking.id, assignment.bookingRoom.id, roomId);
  }

  return (
    <div className={styles.page}>
      {errorMessage ? <Alert type="error" showIcon message={errorMessage} /> : null}
      {successMessage ? <Alert type="success" showIcon message={successMessage} /> : null}
      <section className={styles.panel} aria-label="Danh sách đặt phòng">
        <div className={styles.toolbar}>
          <Space wrap>
            <Input.Search
              allowClear
              className={styles.search}
              placeholder="Tìm mã, tên hoặc số điện thoại"
              aria-label="Tìm đặt phòng"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Select
              allowClear
              aria-label="Lọc theo trạng thái đặt phòng"
              placeholder="Tất cả trạng thái"
              value={statusFilter}
              onChange={(value: BookingStatus | undefined) => setStatusFilter(value)}
              options={Object.entries(bookingStatusLabels).map(([value, label]) => ({ value, label }))}
              style={{ width: 190 }}
            />
          </Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={retry}
            loading={isLoading}
            aria-label="Tải lại danh sách đặt phòng"
          >
            Tải lại
          </Button>
        </div>
        <BookingsTable
          bookings={filteredBookings}
          allBookings={bookings}
          isLoading={isLoading}
          isSaving={isSaving}
          onAssignRoom={(booking, room) => void openAssignment(booking, room)}
          onChangeStatus={(booking, status) => {
            void changeBookingStatus(booking.id, status);
          }}
        />
      </section>
      <BookingRoomAssignmentModal
        key={
          assignment
            ? `${assignment.booking.id}:${assignment.bookingRoom.id}`
            : "no-room-assignment"
        }
        booking={assignment?.booking ?? null}
        bookingRoom={assignment?.bookingRoom ?? null}
        rooms={assignment?.rooms ?? []}
        isLoadingRooms={isLoadingRooms}
        isSaving={isSaving}
        errorMessage={errorMessage}
        onCancel={() => setAssignment(null)}
        onAssign={saveAssignment}
      />
    </div>
  );
}
