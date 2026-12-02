"use client";

import { useMemo, useState } from "react";
import UseAnimations from "react-useanimations";
import home from "react-useanimations/lib/home";
import { Alert, Button, Empty, Spin, Tag } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import useAdminRoomOverview from "../hooks/useAdminRoomOverview";
import { roomStatuses, roomStatusIconColors, roomStatusLabels } from "../roomStatuses";
import type { ManagedRoom } from "../types";
import RoomDetailsDrawer from "./RoomDetailsDrawer";
import styles from "./AdminDashboard.module.css";

export default function AdminDashboard() {
  const { rooms, isLoading, errorMessage, retry } = useAdminRoomOverview();
  const [selectedRoom, setSelectedRoom] = useState<ManagedRoom | null>(null);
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

      <div className={styles.roomSummary} aria-label="Tổng hợp trạng thái phòng">
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Tổng số phòng</span>
          <strong className={styles.summaryValue}>{rooms.length}</strong>
        </div>
        {roomCounts.map(({ status, count }) => (
          <div className={styles.summaryCard} key={status}>
            <span className={styles.summaryLabel}>
              <span
                className={styles.statusDot}
                style={{ backgroundColor: roomStatusIconColors[status] }}
              />
              {roomStatusLabels[status]}
            </span>
            <strong className={styles.summaryValue}>{count}</strong>
          </div>
        ))}
      </div>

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
                  <button
                    className={styles.roomTile}
                    key={room.id}
                    type="button"
                    aria-label={`Phòng ${room.roomNumber}, ${roomStatusLabels[room.status]}. Xem chi tiết`}
                    style={{ borderTopColor: roomStatusIconColors[room.status] }}
                    onClick={() => setSelectedRoom(room)}
                  >
                    <UseAnimations
                      animation={home}
                      interaction="hover"
                      size={36}
                      strokeColor={roomStatusIconColors[room.status]}
                      fillColor={roomStatusIconColors[room.status]}
                      aria-hidden="true"
                    />
                    <strong>{room.roomNumber}</strong>
                    <span className={styles.roomType}>{room.roomTypeName}</span>
                    <span className={styles.roomStatus}>{roomStatusLabels[room.status]}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <RoomDetailsDrawer
        room={selectedRoom}
        onClose={() => setSelectedRoom(null)}
      />
    </section>
  );
}
