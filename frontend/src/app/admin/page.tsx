import type { Metadata } from "next";
import { AdminDashboard } from "@/features/admin";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Quản trị – ${siteConfig.name}`,
  description: "Khu vực quản trị River Hotel Hà Tiên.",
};

export default function AdminRoute() {
  return <AdminDashboard />;
}
