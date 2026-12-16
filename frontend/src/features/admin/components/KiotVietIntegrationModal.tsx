"use client";

import { useEffect, useState } from "react";
import { Alert, Button, Form, Input, Modal, Space, Switch } from "antd";
import { ApiOutlined } from "@ant-design/icons";
import type {
  CreateKiotVietIntegrationInput,
  KiotVietConnectionTestResult,
  KiotVietIntegration,
  UpdateKiotVietIntegrationInput,
} from "../types";

const DEFAULT_BASE_URL = "https://api-integration-hotel.kiotviet.vn";

type FormValues = {
  connectionName: string;
  retailer: string;
  clientId?: string;
  publicApiKey?: string;
  baseUrl?: string;
  isActive: boolean;
};

type KiotVietIntegrationModalProps = {
  open: boolean;
  editingItem: KiotVietIntegration | null;
  isSaving: boolean;
  onCancel: () => void;
  onCreate: (input: CreateKiotVietIntegrationInput) => Promise<boolean>;
  onUpdate: (id: number, input: UpdateKiotVietIntegrationInput) => Promise<boolean>;
  onTestCredentials: (
    baseUrl: string | null,
    publicApiKey: string,
  ) => Promise<KiotVietConnectionTestResult | null>;
};

export default function KiotVietIntegrationModal({
  open,
  editingItem,
  isSaving,
  onCancel,
  onCreate,
  onUpdate,
  onTestCredentials,
}: KiotVietIntegrationModalProps) {
  const [form] = Form.useForm<FormValues>();
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<KiotVietConnectionTestResult | null>(null);

  useEffect(() => {
    if (!open) return;

    if (editingItem) {
      form.setFieldsValue({
        connectionName: editingItem.connectionName,
        retailer: editingItem.retailer,
        clientId: editingItem.clientId ?? "",
        publicApiKey: "",
        baseUrl: editingItem.baseUrl,
        isActive: editingItem.isActive,
      });
    } else {
      form.setFieldsValue({
        connectionName: "Kết nối KiotViet",
        retailer: "",
        clientId: "",
        publicApiKey: "",
        baseUrl: DEFAULT_BASE_URL,
        isActive: true,
      });
    }
  }, [editingItem, form, open]);

  async function handleTestConnection() {
    const publicApiKey = form.getFieldValue("publicApiKey")?.trim() ?? "";
    const baseUrl = form.getFieldValue("baseUrl")?.trim() || DEFAULT_BASE_URL;

    if (!publicApiKey) {
      form.setFields([
        {
          name: "publicApiKey",
          errors: [
            editingItem
              ? "Nhập mã bảo mật mới để kiểm tra, hoặc dùng nút Kiểm tra ngoài bảng cho mã đã lưu."
              : "Vui lòng nhập mã bảo mật (PublicApiKey) để kiểm tra.",
          ],
        },
      ]);
      return;
    }

    setIsTesting(true);
    setTestResult(null);
    try {
      const result = await onTestCredentials(baseUrl, publicApiKey);
      if (result) setTestResult(result);
    } finally {
      setIsTesting(false);
    }
  }

  function handleClose() {
    setTestResult(null);
    onCancel();
  }

  async function handleFinish(values: FormValues) {
    const baseUrl = values.baseUrl?.trim() || DEFAULT_BASE_URL;
    const clientId = values.clientId?.trim() || null;

    if (editingItem) {
      const ok = await onUpdate(editingItem.id, {
        connectionName: values.connectionName.trim(),
        retailer: values.retailer.trim(),
        clientId,
        publicApiKey: values.publicApiKey?.trim() || null,
        baseUrl,
        isActive: values.isActive,
      });
      if (ok) handleClose();
      return;
    }

    const ok = await onCreate({
      connectionName: values.connectionName.trim(),
      retailer: values.retailer.trim(),
      clientId,
      publicApiKey: (values.publicApiKey ?? "").trim(),
      baseUrl,
      isActive: values.isActive,
    });
    if (ok) handleClose();
  }

  return (
    <Modal
      open={open}
      title={editingItem ? "Cập nhật kết nối KiotViet" : "Thêm kết nối KiotViet"}
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
      width={560}
    >
      <Form<FormValues>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        autoComplete="off"
      >
        <Form.Item
          label="Tên kết nối"
          name="connectionName"
          rules={[{ required: true, message: "Vui lòng nhập tên kết nối." }]}
        >
          <Input placeholder="Ví dụ: Khách sạn chính (tester7980)" />
        </Form.Item>

        <Form.Item
          label="Tên gian hàng (Retailer)"
          name="retailer"
          extra="Có thể nhập tester7980 hoặc tester7980.kiotviet.vn"
          rules={[{ required: true, message: "Vui lòng nhập tên gian hàng." }]}
        >
          <Input placeholder="tester7980" />
        </Form.Item>

        <Form.Item
          label="Mã bảo mật (PublicApiKey)"
          name="publicApiKey"
          extra={
            editingItem
              ? `Mã hiện tại: ${editingItem.publicApiKeyMasked}. Để trống nếu giữ nguyên mã cũ.`
              : "Lấy trong KiotViet Hotel → Thiết lập → Khách sạn → Kết nối API."
          }
          rules={
            editingItem
              ? []
              : [{ required: true, message: "Vui lòng nhập mã bảo mật (PublicApiKey)." }]
          }
        >
          <Input.Password placeholder={editingItem ? "Để trống để giữ mã hiện tại" : "MTE=.200..."} />
        </Form.Item>

        <Form.Item label="Client ID (tuỳ chọn)" name="clientId">
          <Input placeholder="Ví dụ: aaf61111-8a18-4e93-8c11-40a901ea84a7" />
        </Form.Item>

        <Form.Item
          label="API Base URL"
          name="baseUrl"
          rules={[{ required: true, message: "Vui lòng nhập Base URL." }]}
        >
          <Input placeholder={DEFAULT_BASE_URL} />
        </Form.Item>

        <Form.Item label="Kích hoạt để đồng bộ ngay" name="isActive" valuePropName="checked">
          <Switch />
        </Form.Item>

        {testResult ? (
          <Alert
            style={{ marginBottom: 16 }}
            type={testResult.isSuccess ? "success" : "error"}
            showIcon
            message={testResult.message}
            description={
              testResult.isSuccess && testResult.branches.length > 0
                ? `Retailer ID: ${testResult.retailerId ?? "—"} · Chi nhánh: ${testResult.branches
                    .map((b) => (b.locationName ? `${b.name} (${b.locationName})` : b.name))
                    .join(", ")}`
                : undefined
            }
          />
        ) : null}

        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
          <Button
            icon={<ApiOutlined />}
            onClick={() => void handleTestConnection()}
            loading={isTesting}
            disabled={isSaving}
          >
            Kiểm tra kết nối
          </Button>
          <Space>
            <Button onClick={handleClose} disabled={isSaving || isTesting}>
              Hủy
            </Button>
            <Button type="primary" htmlType="submit" loading={isSaving} disabled={isTesting}>
              {editingItem ? "Lưu thay đổi" : "Lưu kết nối"}
            </Button>
          </Space>
        </div>
      </Form>
    </Modal>
  );
}
