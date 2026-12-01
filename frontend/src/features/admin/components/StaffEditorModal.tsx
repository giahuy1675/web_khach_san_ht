"use client";

import { useEffect } from "react";
import { Alert, Form, Input, Modal } from "antd";
import type { CreateStaffInput } from "../types";

type StaffEditorModalProps = {
  open: boolean;
  isSaving: boolean;
  errorMessage: string;
  onCancel: () => void;
  onSubmit: (input: CreateStaffInput) => Promise<boolean>;
};

export default function StaffEditorModal({
  open,
  isSaving,
  errorMessage,
  onCancel,
  onSubmit,
}: StaffEditorModalProps) {
  const [form] = Form.useForm<CreateStaffInput>();

  useEffect(() => {
    if (open) form.resetFields();
  }, [form, open]);

  function submit(values: CreateStaffInput) {
    void onSubmit({ email: values.email.trim(), password: values.password });
  }

  return (
    <Modal
      title="Tạo tài khoản lễ tân"
      open={open}
      okText="Tạo tài khoản"
      cancelText="Hủy"
      onCancel={onCancel}
      onOk={() => form.submit()}
      okButtonProps={{ loading: isSaving }}
      destroyOnHidden
    >
      {errorMessage ? <Alert type="error" showIcon message={errorMessage} style={{ marginBottom: 16 }} /> : null}
      <Form form={form} layout="vertical" onFinish={submit}>
        <Form.Item
          label="Email đăng nhập"
          name="email"
          rules={[
            { required: true, message: "Vui lòng nhập email." },
            { type: "email", message: "Email không hợp lệ." },
            { max: 256, message: "Email tối đa 256 ký tự." },
          ]}
        >
          <Input autoComplete="email" maxLength={256} />
        </Form.Item>
        <Form.Item
          label="Mật khẩu tạm thời"
          name="password"
          rules={[
            { required: true, message: "Vui lòng nhập mật khẩu." },
            {
              validator: async (_, value: string | undefined) => {
                if (!value) return;
                const meetsPolicy =
                  value.length >= 12
                  && /[a-z]/.test(value)
                  && /[A-Z]/.test(value)
                  && /\d/.test(value)
                  && /[^A-Za-z0-9]/.test(value);
                if (!meetsPolicy) {
                  throw new Error(
                    "Mật khẩu cần ít nhất 12 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.",
                  );
                }
              },
            },
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <p>
          Nhân viên nên đổi mật khẩu ngay sau lần đăng nhập đầu tiên. Hệ thống hiện chưa có API khóa
          hoặc xóa tài khoản.
        </p>
      </Form>
    </Modal>
  );
}
