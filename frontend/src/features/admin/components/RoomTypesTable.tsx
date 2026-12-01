"use client";

import { useState } from "react";
import { Button, Dropdown, Flex, Modal, Space, Switch, Tag } from "antd";
import type { MenuProps, TableProps } from "antd";
import { MoreOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import type { ManagedRoomType } from "../types";
import styles from "./RoomTypesManagement.module.css";
import AdminTable from "./AdminTable";
import RoomTypeDetailsDrawer from "./RoomTypeDetailsDrawer";

type RoomTypesTableProps = {
  roomTypes: ManagedRoomType[];
  includeInactive: boolean;
  isLoading: boolean;
  isSaving: boolean;
  onIncludeInactiveChange: (include: boolean) => void;
  onReload: () => void;
  onCreate: () => void;
  onEdit: (roomType: ManagedRoomType) => void;
  onManageAmenities: (roomType: ManagedRoomType) => void;
  onDeactivate: (id: number) => Promise<boolean>;
};

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export default function RoomTypesTable({
  roomTypes,
  includeInactive,
  isLoading,
  isSaving,
  onIncludeInactiveChange,
  onReload,
  onCreate,
  onEdit,
  onManageAmenities,
  onDeactivate,
}: RoomTypesTableProps) {
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<number | null>(null);
  const selectedRoomType =
    roomTypes.find((roomType) => roomType.id === selectedRoomTypeId) ?? null;
  const columns: TableProps<ManagedRoomType>["columns"] = [
    { title: "Mã", dataIndex: "code", key: "code", width: 120 },
    {
      title: "Tên hạng phòng",
      dataIndex: "name",
      key: "name",
      render: (name: string, roomType) => (
        <Button
          aria-label={`Xem chi tiết hạng phòng ${name}`}
          className={styles.nameLink}
          type="link"
          onClick={() => setSelectedRoomTypeId(roomType.id)}
        >
          {name}
        </Button>
      ),
    },
    {
      title: "Giá mỗi đêm",
      dataIndex: "basePricePerNight",
      key: "basePricePerNight",
      render: (price: number) => currencyFormatter.format(price),
    },
    {
      title: "Diện tích",
      dataIndex: "areaSqm",
      key: "areaSqm",
      render: (area: number) => `${area} m²`,
    },
    {
      title: "Sức chứa",
      key: "capacity",
      render: (_value: unknown, roomType) =>
        `${roomType.maxAdults} người lớn${roomType.maxChildren ? `, ${roomType.maxChildren} trẻ em` : ""}`,
    },
    { title: "Số phòng", dataIndex: "roomCount", key: "roomCount", width: 100 },
    {
      title: "Tiện nghi",
      key: "amenities",
      render: (_value: unknown, roomType) => (
        <Flex gap="small" align="center" wrap>
          {roomType.amenities.length > 0
            ? roomType.amenities.map((amenity) => (
                <Tag color="geekblue" key={amenity.id}>
                  {amenity.name}
                </Tag>
              ))
            : <Tag>Chưa gán tiện nghi</Tag>}
        </Flex>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive: boolean) => (
        <Tag color={isActive ? "success" : "default"}>
          {isActive ? "Đang kinh doanh" : "Ngừng kinh doanh"}
        </Tag>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 80,
      align: "center",
      render: (_value: unknown, roomType) => {
        const items: MenuProps["items"] = [
          { key: "edit", label: "Sửa hạng phòng" },
          { key: "amenities", label: "Quản lý tiện nghi" },
          ...(roomType.isActive
            ? [
                { type: "divider" as const },
                { key: "deactivate", label: "Ngừng kinh doanh", danger: true },
              ]
            : []),
        ];

        return (
          <Dropdown
            trigger={["click"]}
            placement="bottomRight"
            menu={{
              items,
              onClick: ({ key, domEvent }) => {
                domEvent.stopPropagation();
                if (key === "edit") onEdit(roomType);
                if (key === "amenities") onManageAmenities(roomType);
                if (key === "deactivate") {
                  Modal.confirm({
                    title: `Ngừng kinh doanh ${roomType.name}?`,
                    content: "Hạng phòng sẽ ẩn khỏi tìm kiếm mới; lịch sử đặt phòng được giữ lại.",
                    okText: "Ngừng kinh doanh",
                    cancelText: "Hủy",
                    okButtonProps: { danger: true },
                    onOk: async () => {
                      await onDeactivate(roomType.id);
                    },
                  });
                }
              },
            }}
          >
            <Button
              aria-label={`Thao tác hạng phòng ${roomType.name}`}
              icon={<MoreOutlined />}
              type="text"
              disabled={isSaving}
              onClick={(event) => event.stopPropagation()}
            />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <section className={styles.panel} aria-label="Danh sách hạng phòng">
      <div className={styles.toolbar}>
        <label className={styles.filter}>
          <Switch
            checked={includeInactive}
            onChange={onIncludeInactiveChange}
            aria-label="Hiện cả hạng phòng ngừng kinh doanh"
          />
          Hiện cả hạng phòng ngừng kinh doanh
        </label>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={onReload} loading={isLoading}>
            Tải lại
          </Button>
          <Button type="primary" icon={<PlusOutlined />} disabled={isSaving} onClick={onCreate}>
            Thêm hạng phòng
          </Button>
        </Space>
      </div>
      <AdminTable<ManagedRoomType>
        columns={columns}
        dataSource={roomTypes}
        loading={isLoading}
        rowKey="id"
        scroll={{ x: "max-content" }}
        style={{ width: "100%" }}
        locale={{ emptyText: "Chưa có hạng phòng nào." }}
        onRow={(roomType) => ({
          onClick: (event) => {
            if (
              event.target instanceof HTMLElement
              && event.target.closest("button, a, input, .ant-select, .ant-dropdown")
            ) {
              return;
            }
            setSelectedRoomTypeId(roomType.id);
          },
          style: { cursor: "pointer" },
        })}
      />
      <RoomTypeDetailsDrawer
        roomType={selectedRoomType}
        onClose={() => setSelectedRoomTypeId(null)}
        onEdit={onEdit}
        onManageAmenities={onManageAmenities}
      />
    </section>
  );
}
