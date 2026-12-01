"use client";

import { Button, Descriptions, Drawer, Space, Tag } from "antd";
import { EditOutlined } from "@ant-design/icons";
import { roomStatusLabels } from "../roomStatuses";
import type { ManagedRoom } from "../types";

type RoomDetailsDrawerProps = {
  room: ManagedRoom | null;
  onClose: () => void;
  onEdit: (room: ManagedRoom) => void;
};

const statusColors: Record<ManagedRoom["status"], string> = {
  Available: "success",
  Occupied: "processing",
  Cleaning: "warning",
  Maintenance: "error",
};

export default function RoomDetailsDrawer({
  room,
  onClose,
  onEdit,
}: RoomDetailsDrawerProps) {
  return (
    <Drawer
      title={room ? `Chi tiết phòng ${room.roomNumber}` : "Chi tiết phòng"}
      placement="right"
      size={500}
      open={room !== null}
      onClose={onClose}
      extra={
        <Space>
          <Button onClick={onClose}>Đóng</Button>
          <Button
            type="primary"
            icon={<EditOutlined />}
            disabled={!room}
            onClick={() => {
              if (!room) return;
              onClose();
              onEdit(room);
            }}
          >
            Chỉnh sửa
          </Button>
        </Space>
      }
      destroyOnHidden
    >
      {room ? (
        <Descriptions bordered column={1} size="small">
          <Descriptions.Item label="Mã phòng nội bộ">{room.id}</Descriptions.Item>
          <Descriptions.Item label="Số phòng">{room.roomNumber}</Descriptions.Item>
          <Descriptions.Item label="Tầng">{room.floor}</Descriptions.Item>
          <Descriptions.Item label="Hạng phòng">{room.roomTypeName}</Descriptions.Item>
          <Descriptions.Item label="Trạng thái">
            <Tag color={statusColors[room.status]}>{roomStatusLabels[room.status]}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Ghi chú vận hành">
            {room.notes || "Chưa có ghi chú."}
          </Descriptions.Item>
        </Descriptions>
      ) : null}
    </Drawer>
  );
}
