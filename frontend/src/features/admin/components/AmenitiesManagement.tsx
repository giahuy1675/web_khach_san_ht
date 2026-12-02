"use client";

import { useMemo, useState } from "react";
import { Button, Input, Popconfirm, Space } from "antd";
import type { TableProps } from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import useAmenitiesManagement from "../hooks/useAmenitiesManagement";
import HotelIcon, { getHotelIconOption } from "@/shared/components/icons/HotelIcon";
import type { AmenityInput, ManagedAmenity } from "../types";
import AmenityEditorDrawer from "./AmenityEditorDrawer";
import styles from "./RoomTypesManagement.module.css";
import AdminTable from "./AdminTable";

export default function AmenitiesManagement() {
  const {
    amenities,
    isLoading,
    isSaving,
    retry,
    createAmenity,
    updateAmenity,
    deleteAmenity,
  } = useAmenitiesManagement();
  const [search, setSearch] = useState("");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingAmenity, setEditingAmenity] = useState<ManagedAmenity | null>(null);

  const filteredAmenities = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return amenities.filter(
      (amenity) =>
        !term
        || amenity.name.toLocaleLowerCase().includes(term)
        || amenity.category.toLocaleLowerCase().includes(term),
    );
  }, [amenities, search]);

  function openEditor(amenity: ManagedAmenity | null) {
    setEditingAmenity(amenity);
    setIsEditorOpen(true);
  }

  async function saveAmenity(input: AmenityInput) {
    const saved = editingAmenity
      ? await updateAmenity(editingAmenity.id, input)
      : await createAmenity(input);
    if (saved) setIsEditorOpen(false);
    return saved;
  }

  const columns: TableProps<ManagedAmenity>["columns"] = [
    { title: "Nhóm", dataIndex: "category", key: "category", width: 220 },
    {
      title: "Tên tiện nghi",
      dataIndex: "name",
      key: "name",
      render: (name: string) => <strong>{name}</strong>,
    },
    {
      title: "Biểu tượng",
      dataIndex: "iconName",
      key: "iconName",
      render: (name: string | null) => {
        if (!name) return "—";
        const iconOption = getHotelIconOption(name);
        return (
          <Space size="small">
            <HotelIcon name={name} />
            <span>{iconOption?.label ?? name}</span>
          </Space>
        );
      },
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 120,
      render: (_value: unknown, amenity) => (
        <Space size="small">
          <Button
            aria-label={`Sửa tiện nghi ${amenity.name}`}
            icon={<EditOutlined />}
            type="text"
            disabled={isSaving}
            onClick={() => openEditor(amenity)}
          />
          <Popconfirm
            title={`Xóa tiện nghi ${amenity.name}?`}
            description="Chỉ có thể xóa khi tiện nghi đã được gỡ khỏi mọi hạng phòng."
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true, loading: isSaving }}
            onConfirm={async () => {
              await deleteAmenity(amenity.id);
            }}
          >
            <Button
              aria-label={`Xóa tiện nghi ${amenity.name}`}
              danger
              icon={<DeleteOutlined />}
              type="text"
              disabled={isSaving}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <section className={styles.panel} aria-label="Danh sách tiện nghi">
        <div className={styles.toolbar}>
          <Input.Search
            allowClear
            className={styles.search}
            placeholder="Tìm tên hoặc nhóm tiện nghi"
            aria-label="Tìm tiện nghi"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Space>
            <Button icon={<ReloadOutlined />} onClick={retry} loading={isLoading}>
              Tải lại
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              disabled={isSaving}
              onClick={() => openEditor(null)}
            >
              Thêm tiện nghi
            </Button>
          </Space>
        </div>
        <AdminTable<ManagedAmenity>
          columns={columns}
          dataSource={filteredAmenities}
          loading={isLoading}
          rowKey="id"
          scroll={{ x: "max-content" }}
          style={{ width: "100%" }}
          locale={{ emptyText: "Chưa có tiện nghi phù hợp." }}
        />
      </section>
      <AmenityEditorDrawer
        open={isEditorOpen}
        amenity={editingAmenity}
        isSaving={isSaving}
        onCancel={() => setIsEditorOpen(false)}
        onSubmit={saveAmenity}
      />
    </div>
  );
}
