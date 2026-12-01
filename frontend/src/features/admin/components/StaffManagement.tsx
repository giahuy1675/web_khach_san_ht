"use client";

import { useState } from "react";
import { Alert, Button, Space, Tag } from "antd";
import type { TableProps } from "antd";
import { PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import useStaffManagement from "../hooks/useStaffManagement";
import type { CreateStaffInput, ManagedStaffAccount } from "../types";
import StaffEditorModal from "./StaffEditorModal";
import styles from "./RoomTypesManagement.module.css";
import AdminTable from "./AdminTable";

export default function StaffManagement() {
  const {
    staff,
    isLoading,
    isSaving,
    errorMessage,
    successMessage,
    retry,
    createStaffAccount,
  } = useStaffManagement();
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  async function createAccount(input: CreateStaffInput) {
    const created = await createStaffAccount(input);
    if (created) setIsEditorOpen(false);
    return created;
  }

  const columns: TableProps<ManagedStaffAccount>["columns"] = [
    { title: "Email", dataIndex: "email", key: "email", render: (email: string | null) => email || "—" },
    { title: "ID tài khoản", dataIndex: "userId", key: "userId", ellipsis: true },
    {
      title: "Trạng thái",
      dataIndex: "isLockedOut",
      key: "isLockedOut",
      render: (isLockedOut: boolean) => (
        <Tag color={isLockedOut ? "red" : "success"}>
          {isLockedOut ? "Đang bị khóa" : "Đang hoạt động"}
        </Tag>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      {errorMessage ? <Alert type="error" showIcon message={errorMessage} /> : null}
      {successMessage ? <Alert type="success" showIcon message={successMessage} /> : null}
      <section className={styles.panel} aria-label="Danh sách nhân viên lễ tân">
        <div className={styles.toolbar}>
          <span>{staff.length} tài khoản</span>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={retry} loading={isLoading}>
              Tải lại
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              disabled={isSaving}
              onClick={() => setIsEditorOpen(true)}
            >
              Tạo tài khoản lễ tân
            </Button>
          </Space>
        </div>
        <AdminTable<ManagedStaffAccount>
          columns={columns}
          dataSource={staff}
          loading={isLoading}
          rowKey="userId"
          scroll={{ x: "max-content" }}
          style={{ width: "100%" }}
          locale={{ emptyText: "Chưa có tài khoản lễ tân." }}
        />
      </section>
      <StaffEditorModal
        open={isEditorOpen}
        isSaving={isSaving}
        errorMessage={errorMessage}
        onCancel={() => setIsEditorOpen(false)}
        onSubmit={createAccount}
      />
    </div>
  );
}
