"use client";

import { useState } from "react";
import { Alert, Button } from "antd";
import { PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import useBookingsManagement from "../hooks/useBookingsManagement";
import useBookingFilters from "../hooks/useBookingFilters";
import type { ManagedBooking, ManagedBookingRoom, ManagedRoom } from "../types";
import BookingRoomAssignmentModal from "./BookingRoomAssignmentModal";
import BookingsFilters from "./BookingsFilters";
import BookingsTable from "./BookingsTable";
import CreateBookingDrawer from "./CreateBookingDrawer";
import styles from "./RoomTypesManagement.module.css";

type AssignmentState = {
  booking: ManagedBooking;
  bookingRoom: ManagedBookingRoom;
  rooms: ManagedRoom[];
};

export default function BookingsManagement() {
  const {
    query,
    searchInput,
    statusFilter,
    datePickerKey,
    pageNumber,
    pageSize,
    setSearchInput,
    clearFilters,
    updateStatusFilter,
    updateCheckInRange,
    updateCheckOutRange,
    updatePage,
  } = useBookingFilters();
  const {
    bookings,
    totalCount,
    isLegacyApi,
    isLoading,
    isSaving,
    errorMessage,
    successMessage,
    retry,
    loadAssignableRooms,
    searchRoomAvailability,
    createBooking,
    changeBookingStatus,
    assignBookingRoom,
  } = useBookingsManagement(query);
  const [assignment, setAssignment] = useState<AssignmentState | null>(null);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [isCreateBookingOpen, setIsCreateBookingOpen] = useState(false);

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
      {errorMessage ? <Alert type="error" showIcon title={errorMessage} /> : null}
      {successMessage ? <Alert type="success" showIcon title={successMessage} /> : null}
      {isLegacyApi ? (
        <Alert
          type="warning"
          showIcon
          title="Backend đang chạy phiên bản cũ; bộ lọc chỉ áp dụng trên tối đa 100 đặt phòng gần nhất. Hãy khởi động lại backend để lọc toàn bộ dữ liệu."
        />
      ) : null}
      <section className={styles.panel} aria-label="Danh sách đặt phòng">
        <div className={styles.toolbar}>
          <BookingsFilters
            searchInput={searchInput}
            statusFilter={statusFilter}
            datePickerKey={datePickerKey}
            onSearchChange={setSearchInput}
            onStatusChange={updateStatusFilter}
            onCheckInRangeChange={updateCheckInRange}
            onCheckOutRangeChange={updateCheckOutRange}
            onClear={clearFilters}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setIsCreateBookingOpen(true)}
          >
            Tạo đặt phòng
          </Button>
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
          bookings={bookings}
          allBookings={bookings}
          totalCount={totalCount}
          pageNumber={pageNumber}
          pageSize={pageSize}
          onPageChange={updatePage}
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
      <CreateBookingDrawer
        open={isCreateBookingOpen}
        isSaving={isSaving}
        errorMessage={errorMessage}
        onCancel={() => setIsCreateBookingOpen(false)}
        onSearchAvailability={searchRoomAvailability}
        onCreateBooking={createBooking}
      />
    </div>
  );
}
