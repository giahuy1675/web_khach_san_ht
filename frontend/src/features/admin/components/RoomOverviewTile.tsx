"use client";

import UseAnimations from "react-useanimations";
import home from "react-useanimations/lib/home";
import plusCircle from "react-useanimations/lib/plusCircle";
import settings from "react-useanimations/lib/settings";
import { roomStatusIconColors, roomStatusLabels } from "../roomStatuses";
import type { ManagedRoom } from "../types";
import styles from "./AdminDashboard.module.css";

type RoomOverviewTileProps = {
  room: ManagedRoom;
  onSelect: (room: ManagedRoom) => void;
  onBook: (room: ManagedRoom) => void;
  onEdit: (room: ManagedRoom) => void;
};

export default function RoomOverviewTile({
  room,
  onSelect,
  onBook,
  onEdit,
}: RoomOverviewTileProps) {
  const isAvailable = room.status === "Available";

  return (
    <div className={styles.roomTile}>
      <button
        className={styles.roomTileContent}
        type="button"
        aria-label={`Phòng ${room.roomNumber}, ${roomStatusLabels[room.status]}. Xem chi tiết`}
        onClick={() => onSelect(room)}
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
      <button
        className={`${styles.roomAction} ${isAvailable ? styles.roomActionBooking : ""}`}
        type="button"
        aria-label={
          isAvailable
            ? `Tạo đặt phòng cho phòng ${room.roomNumber}`
            : `Chỉnh sửa thông tin phòng ${room.roomNumber}`
        }
        title={isAvailable ? "Tạo đặt phòng" : "Chỉnh sửa thông tin phòng"}
        onClick={() => (isAvailable ? onBook(room) : onEdit(room))}
      >
        <UseAnimations
          animation={isAvailable ? plusCircle : settings}
          interaction="hover"
          size={22}
          strokeColor={isAvailable ? roomStatusIconColors.Available : "#595959"}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
