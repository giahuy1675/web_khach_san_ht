"use client";

import { useMemo, useState } from "react";
import { Button, Collapse, Empty, Input, Popconfirm, Space, Spin, Table, Tabs } from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import HotelIcon from "@/shared/components/icons/HotelIcon";
import useAmenitiesManagement from "../hooks/useAmenitiesManagement";
import type { AmenityGroupInput, ManagedAmenityGroup } from "../types";
import AmenityGroupEditorDrawer from "./AmenityGroupEditorDrawer";
import styles from "./RoomTypesManagement.module.css";
import groupStyles from "./AmenitiesManagement.module.css";

export default function AmenitiesManagement() {
  const { groups, roomTypes, isLoading, isSaving, retry, saveGroup, deleteGroup } = useAmenitiesManagement();
  const [activeTab, setActiveTab] = useState("unassigned");
  const [search, setSearch] = useState("");
  const [activeGroups, setActiveGroups] = useState<string[]>([]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<ManagedAmenityGroup | null>(null);

  const visibleGroups = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return groups.filter((group) =>
      (activeTab === "unassigned" ? group.roomTypeId === null : String(group.roomTypeId) === activeTab)
      && (!term || group.name.toLocaleLowerCase().includes(term)
      || group.amenities.some((item) => item.name.toLocaleLowerCase().includes(term))),
    );
  }, [activeTab, groups, search]);

  function openEditor(group: ManagedAmenityGroup | null) {
    setEditingGroup(group);
    setEditorOpen(true);
  }

  async function submit(input: AmenityGroupInput) {
    const saved = await saveGroup(editingGroup?.id ?? null, input);
    if (saved) {
      if (!editingGroup) setActiveTab("unassigned");
      setEditorOpen(false);
    }
    return saved;
  }

  return (
    <div className={styles.page}>
      <section className={styles.panel} aria-label="Danh sách nhóm tiện nghi">
        <div className={styles.toolbar}>
          <Input.Search
            allowClear className={styles.search}
            placeholder="Tìm nhóm hoặc tiện nghi chi tiết"
            aria-label="Tìm tiện nghi"
            value={search}
            onChange={(event) => {
              const value = event.target.value;
              const term = value.trim().toLocaleLowerCase();
              setSearch(value);
              if (term) setActiveGroups(groups.filter((group) =>
                group.name.toLocaleLowerCase().includes(term)
                || group.amenities.some((item) => item.name.toLocaleLowerCase().includes(term)),
              ).map((group) => String(group.id)));
            }}
          />
          <Space wrap>
            <Button icon={<ReloadOutlined />} onClick={retry} loading={isLoading}>Tải lại</Button>
            <Button type="primary" icon={<PlusOutlined />} disabled={isSaving} onClick={() => openEditor(null)}>
              Thêm nhóm tiện nghi
            </Button>
          </Space>
        </div>
        <Spin spinning={isLoading}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              { key: "unassigned", label: `Chưa gán (${groups.filter((group) => group.roomTypeId === null).length})` },
              ...roomTypes.map((roomType) => ({
                key: String(roomType.id),
                label: `${roomType.name}${roomType.isActive ? "" : " (ngừng kinh doanh)"} (${groups.filter((group) => group.roomTypeId === roomType.id).length})`,
              })),
            ]}
          />
          {visibleGroups.length === 0 && !isLoading ? (
            <Empty description="Chưa có nhóm tiện nghi phù hợp." />
          ) : (
            <Collapse
              className={groupStyles.groups}
              activeKey={activeGroups}
              onChange={(keys) => setActiveGroups(keys)}
              items={visibleGroups.map((group) => ({
                key: String(group.id),
                label: (
                  <Space>
                    {group.iconName ? <HotelIcon name={group.iconName} /> : null}
                    <strong>{group.name}</strong>
                    <span>({group.amenities.length} tiện nghi)</span>
                    {!group.iconName ? <span>— Chưa chọn biểu tượng</span> : null}
                  </Space>
                ),
                extra: (
                  <Space size="small" onClick={(event) => event.stopPropagation()}>
                    <Button type="text" icon={<EditOutlined />} disabled={isSaving}
                      aria-label={`Sửa nhóm ${group.name}`} onClick={() => openEditor(group)} />
                    <Popconfirm
                      title={`Xóa nhóm ${group.name}?`}
                      description={`Cả ${group.amenities.length} tiện nghi trong nhóm sẽ bị xóa. Không thể xóa nếu nhóm đang gắn với hạng phòng.`}
                      okText="Xóa nhóm" cancelText="Hủy"
                      okButtonProps={{ danger: true, loading: isSaving }}
                      onConfirm={() => deleteGroup(group.id)}
                    >
                      <Button danger type="text" icon={<DeleteOutlined />} disabled={isSaving}
                        aria-label={`Xóa nhóm ${group.name}`} />
                    </Popconfirm>
                  </Space>
                ),
                children: (
                  <Table
                    size="small" pagination={false} rowKey="id" dataSource={group.amenities}
                    columns={[
                      { title: "Mã tiện nghi", dataIndex: "id", key: "id", width: 140 },
                      { title: "Tiện nghi chi tiết", dataIndex: "name", key: "name" },
                    ]}
                  />
                ),
              }))}
            />
          )}
        </Spin>
      </section>
      <AmenityGroupEditorDrawer
        open={editorOpen} group={editingGroup} isSaving={isSaving}
        onCancel={() => { if (!isSaving) setEditorOpen(false); }}
        onSubmit={submit}
      />
    </div>
  );
}
