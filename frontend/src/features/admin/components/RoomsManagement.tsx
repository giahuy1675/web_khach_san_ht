"use client";

import { useMemo, useState } from "react";
import { Alert, Button, Input, Select } from "antd";
import { PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import useRoomsManagement from "../hooks/useRoomsManagement";
import { roomStatuses, roomStatusIconColors, roomStatusLabels } from "../roomStatuses";
import type { ManagedRoom, RoomInput, RoomStatus } from "../types";
import RoomEditorModal from "./RoomEditorModal";
import RoomsTable from "./RoomsTable";
import styles from "./RoomsManagement.module.css";

export default function RoomsManagement() {
  const {
    rooms,
    roomTypes,
    isLoading,
    isSaving,
    errorMessage,
    successMessage,
    retry,
    createRoom,
    updateRoom,
    changeRoomStatus,
    deleteRoom,
  } = useRoomsManagement();
  const [search, setSearch] = useState("");
  const [roomTypeFilter, setRoomTypeFilter] = useState<number>();
  const [statusFilter, setStatusFilter] = useState<RoomStatus>();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<ManagedRoom | null>(null);

  const filteredRooms = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return rooms.filter((room) => {
      const matchesSearch =
        !normalizedSearch
        || room.roomNumber.toLocaleLowerCase().includes(normalizedSearch)
        || room.roomTypeName.toLocaleLowerCase().includes(normalizedSearch);
      return (
        matchesSearch
        && (roomTypeFilter === undefined || room.roomTypeId === roomTypeFilter)
        && (statusFilter === undefined || room.status === statusFilter)
      );
    });
  }, [rooms, roomTypeFilter, search, statusFilter]);

  function openEditor(room: ManagedRoom | null) {
    setEditingRoom(room);
    setIsEditorOpen(true);
  }

  async function saveRoom(input: RoomInput) {
    const saved = editingRoom
      ? await updateRoom(editingRoom.id, input)
      : await createRoom(input);
    if (saved) setIsEditorOpen(false);
    return saved;
  }

  return (
    <div className={styles.page}>
      {errorMessage ? <Alert type="error" showIcon title={errorMessage} /> : null}
      {successMessage ? <Alert type="success" showIcon title={successMessage} /> : null}

      <section className={styles.panel} aria-label="Danh sách phòng">
        <div className={styles.toolbar}>
          <Input.Search
            allowClear
            aria-label="Tìm theo số phòng hoặc hạng phòng"
            className={styles.search}
            placeholder="Tìm số phòng hoặc hạng phòng"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select<number>
            allowClear
            aria-label="Lọc theo hạng phòng"
            className={styles.filter}
            placeholder="Tất cả hạng phòng"
            options={roomTypes.map((roomType) => ({
              value: roomType.id,
              label: roomType.name,
            }))}
            value={roomTypeFilter}
            onChange={(value: number | undefined) => setRoomTypeFilter(value)}
          />
          <Select<RoomStatus>
            allowClear
            aria-label="Lọc theo trạng thái"
            className={styles.filter}
            classNames={{ popup: { root: styles.statusDropdown } }}
            placeholder="Tất cả trạng thái"
            options={roomStatuses.map((status) => ({
              value: status,
              label: (
                <span className={styles.statusOption}>
                  <span
                    aria-hidden="true"
                    className={styles.statusDot}
                    style={{ backgroundColor: roomStatusIconColors[status] }}
                  />
                  {roomStatusLabels[status]}
                </span>
              ),
            }))}
            value={statusFilter}
            onChange={(value) => setStatusFilter(value)}
          />
          <Button icon={<ReloadOutlined />} onClick={retry} loading={isLoading}>
            Tải lại
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            disabled={roomTypes.length === 0 || isSaving}
            onClick={() => openEditor(null)}
          >
            Thêm phòng
          </Button>
        </div>

        <RoomsTable
          rooms={filteredRooms}
          isLoading={isLoading}
          isSaving={isSaving}
          onEdit={openEditor}
          onChangeStatus={changeRoomStatus}
          onDelete={deleteRoom}
        />
      </section>

      <p className={styles.note}>
        Trạng thái “Đang có khách” được điều khiển qua quy trình nhận/trả phòng.
      </p>

      <RoomEditorModal
        open={isEditorOpen}
        room={editingRoom}
        roomTypes={roomTypes}
        isSaving={isSaving}
        onCancel={() => setIsEditorOpen(false)}
        onSubmit={saveRoom}
      />
    </div>
  );
}
