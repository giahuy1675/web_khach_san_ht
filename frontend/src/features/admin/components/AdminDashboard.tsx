"use client";

import { useMemo, useState } from "react";
import { Button, Empty, Space, Spin, Tag } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import useBookingCreation from "../hooks/useBookingCreation";
import useRoomsManagement from "../hooks/useRoomsManagement";
import { roomStatuses, roomStatusIconColors, roomStatusLabels } from "../roomStatuses";
import type { ManagedRoom, RoomInput } from "../types";
import CreateBookingDrawer from "./CreateBookingDrawer";
import RoomDetailsDrawer from "./RoomDetailsDrawer";
import RoomEditorDrawer from "./RoomEditorDrawer";
import RoomOverviewTile from "./RoomOverviewTile";
import styles from "./AdminDashboard.module.css";

export default function AdminDashboard() {
  const {
    rooms,
    roomTypes,
    isLoading,
    isSaving,
    errorMessage,
    retry,
    updateRoom,
  } = useRoomsManagement();
  const {
    isSaving: isBookingSaving,
    errorMessage: bookingErrorMessage,
    priceChangeQuote,
    clearMessages: clearBookingMessages,
    searchRoomAvailability,
    createBooking,
  } = useBookingCreation();
  const [selectedRoom, setSelectedRoom] = useState<ManagedRoom | null>(null);
  const [editingRoom, setEditingRoom] = useState<ManagedRoom | null>(null);
  const [bookingRoom, setBookingRoom] = useState<ManagedRoom | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<ManagedRoom["status"] | null>(null);
  const filteredRooms = useMemo(
    () => selectedStatus ? rooms.filter((room) => room.status === selectedStatus) : rooms,
    [rooms, selectedStatus],
  );
  const roomsByFloor = useMemo(() => {
    const floors = new Map<number, ManagedRoom[]>();
    for (const room of filteredRooms) {
      const floorRooms = floors.get(room.floor) ?? [];
      floorRooms.push(room);
      floors.set(room.floor, floorRooms);
    }

    return [...floors.entries()]
      .sort(([firstFloor], [secondFloor]) => firstFloor - secondFloor)
      .map(([floor, floorRooms]) => ({
        floor,
        rooms: floorRooms.sort((first, second) =>
          first.roomNumber.localeCompare(second.roomNumber, "vi", { numeric: true }),
        ),
      }));
  }, [filteredRooms]);
  const roomCounts = roomStatuses.map((status) => ({
    status,
    count: rooms.filter((room) => room.status === status).length,
  }));

  async function saveRoom(input: RoomInput): Promise<boolean> {
    if (!editingRoom) return false;
    const saved = await updateRoom(editingRoom.id, input);
    if (saved) setEditingRoom(null);
    return saved;
  }

  return (
    <section className={styles.roomOverview} aria-label="Sơ đồ phòng theo tầng">
      <header className={styles.overviewHeader}>
        <h2>Tình trạng phòng</h2>
        <Button icon={<ReloadOutlined />} onClick={retry} loading={isLoading}>
          Tải lại
        </Button>
      </header>

      <Space
        wrap
        size={[8, 8]}
        className={styles.roomSummary}
        aria-label="Lọc phòng theo trạng thái"
      >
        <Button
          type="text"
          className={`${styles.statusFilter} ${selectedStatus === null ? styles.statusFilterActive : ""}`}
          style={{
            borderColor: "#595959",
            backgroundColor: selectedStatus === null
              ? "color-mix(in srgb, #595959 12%, white)"
              : undefined,
          }}
          aria-pressed={selectedStatus === null}
          onClick={() => setSelectedStatus(null)}
        >
          <span className={styles.statusFilterDot} style={{ backgroundColor: "#595959" }} />
          Tổng số phòng: <strong>{rooms.length}</strong>
        </Button>
        {roomCounts.map(({ status, count }) => (
          <Button
            key={status}
            type="text"
            className={`${styles.statusFilter} ${selectedStatus === status ? styles.statusFilterActive : ""}`}
            style={{
              borderColor: roomStatusIconColors[status],
              backgroundColor: selectedStatus === status
                ? `color-mix(in srgb, ${roomStatusIconColors[status]} 18%, white)`
                : undefined,
            }}
            aria-pressed={selectedStatus === status}
            aria-label={`Lọc phòng: ${roomStatusLabels[status]}, ${count} phòng`}
            onClick={() =>
              setSelectedStatus((current) => current === status ? null : status)
            }
          >
            <span
              className={styles.statusFilterDot}
              style={{ backgroundColor: roomStatusIconColors[status] }}
            />
            {roomStatusLabels[status]}: <strong>{count}</strong>
          </Button>
        ))}
      </Space>

      {isLoading ? (
        <div className={styles.overviewLoading} aria-live="polite">
          <Spin tip="Đang tải tình trạng phòng..." />
        </div>
      ) : rooms.length === 0 && !errorMessage ? (
        <Empty
          description="Chưa có phòng để hiển thị."
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Button type="primary" href="/admin/phong">
            Quản lý phòng
          </Button>
        </Empty>
      ) : filteredRooms.length === 0 ? (
        <Empty
          description={
            selectedStatus
              ? `Không có phòng ở trạng thái "${roomStatusLabels[selectedStatus]}".`
              : "Không có phòng phù hợp."
          }
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Button onClick={() => setSelectedStatus(null)}>Xóa bộ lọc</Button>
        </Empty>
      ) : (
        <div className={styles.floorList}>
          {roomsByFloor.map(({ floor, rooms: floorRooms }) => (
            <section className={styles.floorSection} key={floor}>
              <header className={styles.floorHeader}>
                <h3>Tầng {floor}</h3>
                <Tag>{floorRooms.length} phòng</Tag>
              </header>
              <div className={styles.roomGrid}>
                {floorRooms.map((room) => (
                  <RoomOverviewTile
                    key={room.id}
                    room={room}
                    onSelect={setSelectedRoom}
                    onBook={(selected) => {
                      clearBookingMessages();
                      setBookingRoom(selected);
                    }}
                    onEdit={setEditingRoom}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <RoomDetailsDrawer
        room={selectedRoom}
        onClose={() => setSelectedRoom(null)}
        onEdit={setEditingRoom}
      />
      <RoomEditorDrawer
        open={editingRoom !== null}
        room={editingRoom}
        roomTypes={roomTypes}
        isSaving={isSaving}
        onCancel={() => setEditingRoom(null)}
        onSubmit={saveRoom}
      />
      <CreateBookingDrawer
        open={bookingRoom !== null}
        initialRoomTypeId={bookingRoom?.roomTypeId}
        initialRoomNumber={bookingRoom?.roomNumber}
        isSaving={isBookingSaving}
        errorMessage={bookingErrorMessage}
        priceChangeQuote={priceChangeQuote}
        onCancel={() => setBookingRoom(null)}
        onSearchAvailability={searchRoomAvailability}
        onCreateBooking={createBooking}
      />
    </section>
  );
}
