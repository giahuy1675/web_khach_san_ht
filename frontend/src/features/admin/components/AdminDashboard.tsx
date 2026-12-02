"use client";

import { useMemo, useState } from "react";
import { Alert, Badge, Button, Empty, Space, Spin, Tag } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import useBookingCreation from "../hooks/useBookingCreation";
import useRoomsManagement from "../hooks/useRoomsManagement";
import { roomStatuses, roomStatusIconColors, roomStatusLabels } from "../roomStatuses";
import type { ManagedRoom, RoomInput } from "../types";
import CreateBookingDrawer from "./CreateBookingDrawer";
import RoomDetailsDrawer from "./RoomDetailsDrawer";
import RoomEditorModal from "./RoomEditorModal";
import RoomOverviewTile from "./RoomOverviewTile";
import styles from "./AdminDashboard.module.css";

export default function AdminDashboard() {
  const {
    rooms,
    roomTypes,
    isLoading,
    isSaving,
    errorMessage,
    successMessage,
    retry,
    updateRoom,
  } = useRoomsManagement();
  const {
    isSaving: isBookingSaving,
    errorMessage: bookingErrorMessage,
    successMessage: bookingSuccessMessage,
    clearMessages: clearBookingMessages,
    searchRoomAvailability,
    createBooking,
  } = useBookingCreation();
  const [selectedRoom, setSelectedRoom] = useState<ManagedRoom | null>(null);
  const [editingRoom, setEditingRoom] = useState<ManagedRoom | null>(null);
  const [bookingRoom, setBookingRoom] = useState<ManagedRoom | null>(null);
  const roomsByFloor = useMemo(() => {
    const floors = new Map<number, ManagedRoom[]>();
    for (const room of rooms) {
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
  }, [rooms]);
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
        <div>
          <h2>Tình trạng phòng</h2>
          <p>Chọn một phòng để xem thông tin chi tiết.</p>
        </div>
        <Button icon={<ReloadOutlined />} onClick={retry} loading={isLoading}>
          Tải lại
        </Button>
      </header>

      {errorMessage ? <Alert type="error" showIcon title={errorMessage} /> : null}
      {successMessage ? <Alert type="success" showIcon title={successMessage} /> : null}
      {bookingSuccessMessage ? (
        <Alert type="success" showIcon title={bookingSuccessMessage} />
      ) : null}

      <Space wrap size={[20, 10]} className={styles.roomSummary} aria-label="Tổng hợp trạng thái phòng">
        <Badge
          color="#595959"
          text={
            <>
              Tổng số phòng: <strong>{rooms.length}</strong>
            </>
          }
        />
        {roomCounts.map(({ status, count }) => (
          <Badge
            key={status}
            color={roomStatusIconColors[status]}
            text={
              <>
                {roomStatusLabels[status]}: <strong>{count}</strong>
              </>
            }
          />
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
      <RoomEditorModal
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
        onCancel={() => setBookingRoom(null)}
        onSearchAvailability={searchRoomAvailability}
        onCreateBooking={createBooking}
      />
    </section>
  );
}
