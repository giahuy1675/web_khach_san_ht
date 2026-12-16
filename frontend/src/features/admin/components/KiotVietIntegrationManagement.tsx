"use client";

import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Popconfirm, Select, Space, Tag, Typography } from "antd";
import type { TableProps } from "antd";
import {
  ApiOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SaveOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import useKiotVietIntegrations from "../hooks/useKiotVietIntegrations";
import type {
  KiotVietIntegration,
  KiotVietRoomMapping,
  SaveKiotVietRoomMappingItem,
} from "../types";
import AdminTable from "./AdminTable";
import KiotVietIntegrationModal from "./KiotVietIntegrationModal";
import styles from "./RoomTypesManagement.module.css";

function formatDateTime(value: string | null): string {
  if (!value) return "Chưa kiểm tra";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("vi-VN");
}

export default function KiotVietIntegrationManagement() {
  const {
    items,
    isLoading,
    isSaving,
    testingId,
    roomMappingOverview,
    isLoadingMappings,
    isSavingMappings,
    retry,
    createIntegration,
    updateIntegration,
    activateIntegration,
    deleteIntegration,
    testSavedIntegration,
    testCredentials,
    loadRoomClasses,
    saveRoomMappings,
  } = useKiotVietIntegrations();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<KiotVietIntegration | null>(null);
  const [draftMappings, setDraftMappings] = useState<Record<number, number | null>>({});

  const activeConfig = useMemo(
    () => items.find((item) => item.isActive) ?? null,
    [items],
  );

  useEffect(() => {
    if (!activeConfig) return;
    void loadRoomClasses(activeConfig.id).then((overview) => {
      if (!overview) return;
      const next: Record<number, number | null> = {};
      for (const item of overview.mappings) {
        next[item.roomTypeId] = item.kiotVietRoomClassId;
      }
      setDraftMappings(next);
    });
  }, [activeConfig, loadRoomClasses]);

  function openCreate() {
    setEditingItem(null);
    setIsModalOpen(true);
  }

  function openEdit(item: KiotVietIntegration) {
    setEditingItem(item);
    setIsModalOpen(true);
  }

  async function handleReloadMappings() {
    if (!activeConfig) return;
    const overview = await loadRoomClasses(activeConfig.id);
    if (!overview) return;
    const next: Record<number, number | null> = {};
    for (const item of overview.mappings) {
      next[item.roomTypeId] = item.kiotVietRoomClassId;
    }
    setDraftMappings(next);
  }

  async function handleSaveMappings() {
    if (!activeConfig || !roomMappingOverview) return;
    const remoteById = new Map(
      roomMappingOverview.remoteRoomClasses.map((rc) => [rc.id, rc]),
    );
    const payload: SaveKiotVietRoomMappingItem[] = [];

    for (const row of roomMappingOverview.mappings) {
      const selectedId = draftMappings[row.roomTypeId];
      if (!selectedId) continue;
      const remote = remoteById.get(selectedId);
      if (remote) {
        payload.push({
          roomTypeId: row.roomTypeId,
          kiotVietBranchId: remote.branchId,
          kiotVietRoomClassId: remote.id,
          kiotVietRoomClassName: remote.name,
          kiotVietRoomClassVersion: remote.version,
        });
      } else if (row.kiotVietRoomClassId === selectedId && row.kiotVietBranchId) {
        payload.push({
          roomTypeId: row.roomTypeId,
          kiotVietBranchId: row.kiotVietBranchId,
          kiotVietRoomClassId: selectedId,
          kiotVietRoomClassName: row.kiotVietRoomClassName ?? "",
          kiotVietRoomClassVersion: row.kiotVietRoomClassVersion,
        });
      }
    }

    await saveRoomMappings(activeConfig.id, payload);
  }

  const columns: TableProps<KiotVietIntegration>["columns"] = [
    {
      title: "Kết nối",
      dataIndex: "connectionName",
      key: "connectionName",
      render: (name: string, record: KiotVietIntegration) => (
        <Space size={8}>
          <span>{name}</span>
          {record.isActive ? <Tag color="green">Đang dùng</Tag> : null}
        </Space>
      ),
    },
    {
      title: "Gian hàng",
      dataIndex: "retailer",
      key: "retailer",
      render: (retailer: string, record: KiotVietIntegration) => (
        <div>
          <div>{retailer}</div>
          {record.remoteRetailerId ? (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              ID: {record.remoteRetailerId}
            </Typography.Text>
          ) : null}
        </div>
      ),
    },
    {
      title: "Mã bảo mật",
      dataIndex: "publicApiKeyMasked",
      key: "publicApiKeyMasked",
      render: (masked: string) => <code>{masked}</code>,
    },
    {
      title: "Trạng thái kiểm tra",
      key: "lastTest",
      render: (_: unknown, record: KiotVietIntegration) => (
        <div>
          <Space size={6}>
            {record.lastTestSucceeded === true ? (
              <Tag color="success">Kết nối OK</Tag>
            ) : record.lastTestSucceeded === false ? (
              <Tag color="error">Lỗi kết nối</Tag>
            ) : (
              <Tag>Chưa kiểm tra</Tag>
            )}
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {formatDateTime(record.lastTestedAt)}
            </Typography.Text>
          </Space>
          {record.remoteBranchSummary ? (
            <div style={{ fontSize: 12, marginTop: 4 }}>
              Chi nhánh: {record.remoteBranchSummary}
            </div>
          ) : record.lastTestMessage ? (
            <div style={{ fontSize: 12, marginTop: 4 }}>
              {record.lastTestMessage}
            </div>
          ) : null}
        </div>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      render: (_: unknown, record: KiotVietIntegration) => (
        <Space size={4} wrap>
          <Button
            size="small"
            icon={<ApiOutlined />}
            loading={testingId === record.id}
            disabled={isSaving}
            onClick={() => void testSavedIntegration(record.id)}
          >
            Kiểm tra
          </Button>
          {!record.isActive ? (
            <Button
              size="small"
              type="primary"
              ghost
              icon={<CheckCircleOutlined />}
              disabled={isSaving}
              onClick={() => void activateIntegration(record.id)}
            >
              Kích hoạt
            </Button>
          ) : null}
          <Button
            size="small"
            icon={<EditOutlined />}
            disabled={isSaving}
            onClick={() => openEdit(record)}
          >
            Sửa
          </Button>
          <Popconfirm
            title="Xóa cấu hình kết nối này?"
            description="Thao tác này không thể hoàn tác."
            okText="Xóa"
            cancelText="Hủy"
            onConfirm={() => void deleteIntegration(record.id)}
          >
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              disabled={isSaving}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const mappingColumns: TableProps<KiotVietRoomMapping>["columns"] = [
    {
      title: "Hạng phòng trên Web",
      dataIndex: "roomTypeName",
      key: "roomTypeName",
      render: (name: string, record: KiotVietRoomMapping) => (
        <span>
          <strong>{name}</strong> (ID: {record.roomTypeId})
        </span>
      ),
    },
    {
      title: "Hạng phòng tương ứng trên KiotViet",
      key: "kiotVietRoomClassId",
      render: (_: unknown, record: KiotVietRoomMapping) => {
        const options = (roomMappingOverview?.remoteRoomClasses ?? []).map((rc) => ({
          value: rc.id,
          label: `${rc.name} (${rc.code || rc.id}) · Chi nhánh ${rc.branchId}`,
        }));

        const currentVal = draftMappings[record.roomTypeId] ?? null;
        if (currentVal && !options.some((o) => o.value === currentVal) && record.kiotVietRoomClassName) {
          options.unshift({
            value: currentVal,
            label: `${record.kiotVietRoomClassName} (ID: ${currentVal})`,
          });
        }

        return (
          <Select
            allowClear
            style={{ minWidth: 320 }}
            placeholder="Chọn hạng phòng KiotViet"
            value={currentVal}
            options={options}
            onChange={(value) =>
              setDraftMappings((prev) => ({
                ...prev,
                [record.roomTypeId]: value ?? null,
              }))
            }
          />
        );
      },
    },
  ];

  return (
    <div className={styles.page}>
      {activeConfig ? (
        <Alert
          type={activeConfig.lastTestSucceeded === false ? "warning" : "info"}
          showIcon
          message={`Gian hàng đang kích hoạt: ${activeConfig.connectionName} (${activeConfig.retailer})`}
          description={
            activeConfig.remoteBranchSummary
              ? `Chi nhánh: ${activeConfig.remoteBranchSummary} · Kiểm tra gần nhất: ${formatDateTime(activeConfig.lastTestedAt)}`
              : `Kiểm tra gần nhất: ${formatDateTime(activeConfig.lastTestedAt)}`
          }
          action={
            <Button
              size="small"
              icon={<ApiOutlined />}
              loading={testingId === activeConfig.id}
              onClick={() => void testSavedIntegration(activeConfig.id)}
            >
              Kiểm tra ngay
            </Button>
          }
        />
      ) : (
        <Alert
          type="warning"
          showIcon
          message="Chưa có gian hàng KiotViet nào được kích hoạt"
          description="Thêm cấu hình gian hàng và mã bảo mật (PublicApiKey) để hệ thống sẵn sàng đồng bộ dữ liệu với KiotViet."
        />
      )}

      <section className={styles.panel} aria-label="Danh sách cấu hình kết nối KiotViet">
        <div className={styles.toolbar}>
          <span>{items.length} cấu hình gian hàng</span>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={retry} loading={isLoading}>
              Tải lại
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              disabled={isSaving}
              onClick={openCreate}
            >
              Thêm kết nối KiotViet
            </Button>
          </Space>
        </div>

        <AdminTable<KiotVietIntegration>
          columns={columns}
          dataSource={items}
          loading={isLoading}
          rowKey="id"
          scroll={{ x: "max-content" }}
          style={{ width: "100%" }}
          locale={{ emptyText: "Chưa có cấu hình kết nối KiotViet nào." }}
        />
      </section>

      {activeConfig ? (
        <section className={styles.panel} aria-label="Ánh xạ hạng phòng KiotViet">
          <div className={styles.toolbar}>
            <div>
              <strong>Ánh xạ hạng phòng KiotViet ({activeConfig.retailer})</strong>
              <Typography.Text type="secondary" style={{ display: "block", fontSize: 12 }}>
                Khi khách đặt phòng trên web, hệ thống sẽ tự động đẩy đơn sang đúng hạng phòng KiotViet đã ánh xạ.
              </Typography.Text>
            </div>
            <Space>
              <Button
                icon={<SyncOutlined />}
                loading={isLoadingMappings}
                onClick={() => void handleReloadMappings()}
              >
                Tải hạng phòng từ KiotViet
              </Button>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                loading={isSavingMappings}
                disabled={!roomMappingOverview}
                onClick={() => void handleSaveMappings()}
              >
                Lưu ánh xạ
              </Button>
            </Space>
          </div>

          <AdminTable<KiotVietRoomMapping>
            columns={mappingColumns}
            dataSource={roomMappingOverview?.mappings ?? []}
            loading={isLoadingMappings}
            rowKey="roomTypeId"
            scroll={{ x: "max-content" }}
            style={{ width: "100%" }}
            locale={{ emptyText: "Chưa có hạng phòng nào để ánh xạ." }}
          />
        </section>
      ) : null}

      <KiotVietIntegrationModal
        open={isModalOpen}
        editingItem={editingItem}
        isSaving={isSaving}
        onCancel={() => setIsModalOpen(false)}
        onCreate={createIntegration}
        onUpdate={updateIntegration}
        onTestCredentials={testCredentials}
      />
    </div>
  );
}
