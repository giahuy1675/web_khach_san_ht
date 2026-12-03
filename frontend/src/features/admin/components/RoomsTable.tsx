"use client";

import { useState } from "react";
import { Dropdown, Modal, Select, Space } from "antd";
import type { MenuProps, TableProps } from "antd";
import { DownOutlined } from "@ant-design/icons";
import { roomStatuses, roomStatusIconColors, roomStatusLabels } from "../roomStatuses";
import type { ManagedRoom, RoomStatus } from "../types";
import AdminTable from "./AdminTable";
import RoomDetailsDrawer from "./RoomDetailsDrawer";
import styles from "./RoomsManagement.module.css";

type RoomsTableProps = {
  rooms: ManagedRoom[];
  isLoading: boolean;
  isSaving: boolean;
  onEdit: (room: ManagedRoom) => void;
  onChangeStatus: (id: number, status: RoomStatus) => Promise<boolean>;
  onDelete: (id: number) => Promise<boolean>;
};

export default function RoomsTable({
  rooms,
  isLoading,
  isSaving,
  onEdit,
  onChangeStatus,
  onDelete,
}: RoomsTableProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) ?? null;
  const statusOptions = roomStatuses.map((status) => ({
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
    disabled: status === "Occupied",
  }));
  const columns: TableProps<ManagedRoom>["columns"] = [
    { title: "Mã phòng", dataIndex: "id", key: "id", width: 100 },
    {
      title: "Số phòng",
      dataIndex: "roomNumber",
      key: "roomNumber",
      width: "22%",
      render: (roomNumber: string) => <strong>{roomNumber}</strong>,
    },
    { title: "Tầng", dataIndex: "floor", key: "floor", width: "8%" },
    {
      title: "Hạng phòng",
      dataIndex: "roomTypeName",
      key: "roomTypeName",
      width: "25%",
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: "22%",
      align: "center",
      render: (_status: RoomStatus, room) => (
        <Select<RoomStatus>
          aria-label={`Trạng thái phòng ${room.roomNumber}`}
          className={styles.statusSelect}
          classNames={{ popup: { root: styles.statusDropdown } }}
          value={room.status}
          options={statusOptions}
          disabled={isSaving || room.status === "Occupied"}
          popupMatchSelectWidth={180}
          size="small"
          style={{ width: 160 }}
          onChange={(nextStatus) => {
            Modal.confirm({
              title: "Cập nhật trạng thái phòng?",
              content: `${room.roomNumber}: ${roomStatusLabels[room.status]} → ${roomStatusLabels[nextStatus]}`,
              okText: "Cập nhật",
              cancelText: "Hủy",
              onOk: async () => {
                await onChangeStatus(room.id, nextStatus);
              },
            });
          }}
        />
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: "23%",
      align: "center",
      render: (_value: unknown, room) => {
        const items: MenuProps["items"] = [
          { key: "edit", label: "Sửa phòng" },
          { type: "divider" },
          { key: "delete", label: "Xóa phòng", danger: true },
        ];

        return (
          <Dropdown
            disabled={isSaving}
            menu={{
              items,
              style: { minWidth: 180 },
              onClick: ({ key, domEvent }) => {
                domEvent.stopPropagation();
                if (key === "edit") onEdit(room);
                if (key === "delete") {
                  Modal.confirm({
                    title: `Xóa phòng ${room.roomNumber}?`,
                    content: "Phòng có lịch sử đặt sẽ không thể xóa.",
                    okText: "Xóa",
                    cancelText: "Hủy",
                    okButtonProps: { danger: true, loading: isSaving },
                    onOk: async () => {
                      await onDelete(room.id);
                    },
                  });
                }
              },
            }}
          >
            <a
              aria-label={`Thao tác phòng ${room.roomNumber}`}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
            >
              <Space>
                Thao tác
                <DownOutlined />
              </Space>
            </a>
          </Dropdown>
        );
      },
    },
  ];

  return (
    <>
      <AdminTable<ManagedRoom>
        columns={columns}
        dataSource={rooms}
        loading={isLoading}
        rowKey="id"
        style={{ width: "100%" }}
        scroll={{ x: "max-content" }}
        locale={{ emptyText: "Không có phòng phù hợp." }}
        onRow={(room) => ({
          onClick: (event) => {
            if (
              event.target instanceof HTMLElement
              && event.target.closest("button, a, input, .ant-select, .ant-dropdown")
            ) {
              return;
            }
            setSelectedRoomId(room.id);
          },
          style: { cursor: "pointer" },
        })}
      />
      <RoomDetailsDrawer
        room={selectedRoom}
        onClose={() => setSelectedRoomId(null)}
        onEdit={onEdit}
      />
    </>
  );
}
