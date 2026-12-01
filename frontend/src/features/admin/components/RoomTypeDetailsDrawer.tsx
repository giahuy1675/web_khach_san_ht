"use client";

import { Button, Descriptions, Drawer, Flex, Space, Tag } from "antd";
import { EditOutlined, SettingOutlined } from "@ant-design/icons";
import type { ManagedRoomType } from "../types";

type RoomTypeDetailsDrawerProps = {
  roomType: ManagedRoomType | null;
  onClose: () => void;
  onEdit: (roomType: ManagedRoomType) => void;
  onManageAmenities: (roomType: ManagedRoomType) => void;
};

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export default function RoomTypeDetailsDrawer({
  roomType,
  onClose,
  onEdit,
  onManageAmenities,
}: RoomTypeDetailsDrawerProps) {
  return (
    <Drawer
      title={roomType ? `Chi tiết hạng phòng ${roomType.name}` : "Chi tiết hạng phòng"}
      placement="right"
      size={600}
      open={roomType !== null}
      onClose={onClose}
      extra={
        <Space>
          <Button onClick={onClose}>Đóng</Button>
          <Button
            icon={<SettingOutlined />}
            disabled={!roomType}
            onClick={() => {
              if (!roomType) return;
              onClose();
              onManageAmenities(roomType);
            }}
          >
            Tiện nghi
          </Button>
          <Button
            type="primary"
            icon={<EditOutlined />}
            disabled={!roomType}
            onClick={() => {
              if (!roomType) return;
              onClose();
              onEdit(roomType);
            }}
          >
            Chỉnh sửa
          </Button>
        </Space>
      }
      destroyOnHidden
    >
      {roomType ? (
        <Descriptions bordered column={1} size="small">
          <Descriptions.Item label="Mã hạng phòng">{roomType.code}</Descriptions.Item>
          <Descriptions.Item label="Tên hạng phòng">{roomType.name}</Descriptions.Item>
          <Descriptions.Item label="Mô tả">{roomType.description}</Descriptions.Item>
          <Descriptions.Item label="Giá mỗi đêm">
            {currencyFormatter.format(roomType.basePricePerNight)}
          </Descriptions.Item>
          <Descriptions.Item label="Diện tích">{roomType.areaSqm} m²</Descriptions.Item>
          <Descriptions.Item label="Loại giường">{roomType.bedType}</Descriptions.Item>
          <Descriptions.Item label="Hướng nhìn">{roomType.viewType}</Descriptions.Item>
          <Descriptions.Item label="Sức chứa">
            {roomType.maxAdults} người lớn, {roomType.maxChildren} trẻ em (tối đa{" "}
            {roomType.maxOccupancy} người)
          </Descriptions.Item>
          <Descriptions.Item label="Vật nuôi">
            {roomType.allowsPets ? "Cho phép" : "Không cho phép"}
          </Descriptions.Item>
          <Descriptions.Item label="Số phòng">{roomType.roomCount}</Descriptions.Item>
          <Descriptions.Item label="Trạng thái">
            <Tag color={roomType.isActive ? "success" : "default"}>
              {roomType.isActive ? "Đang kinh doanh" : "Ngừng kinh doanh"}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Tiện nghi">
            {roomType.amenities.length > 0 ? (
              <Flex gap="small" align="center" wrap>
                {roomType.amenities.map((amenity) => (
                  <Tag color="geekblue" key={amenity.id}>
                    {amenity.name}
                  </Tag>
                ))}
              </Flex>
            ) : (
              "Chưa gán tiện nghi."
            )}
          </Descriptions.Item>
        </Descriptions>
      ) : null}
    </Drawer>
  );
}
