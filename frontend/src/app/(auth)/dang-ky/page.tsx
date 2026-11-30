import type { Metadata } from "next";
import { RegisterPage } from "@/features/auth";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Đăng ký – ${siteConfig.name}`,
  description: "Tạo tài khoản River Hotel Hà Tiên để quản lý các đặt phòng của bạn.",
};

export default function RegisterRoute() {
  return <RegisterPage />;
}
