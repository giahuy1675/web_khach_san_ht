import type { Metadata } from "next";
import { LoginPage } from "@/features/auth";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Đăng nhập – ${siteConfig.name}`,
  description: "Đăng nhập để quản lý hành trình nghỉ dưỡng và đặt phòng tại River Hotel Hà Tiên.",
};

export default function LoginRoute() {
  return <LoginPage />;
}
