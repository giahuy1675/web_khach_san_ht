import type { Metadata } from "next";
import { KiotVietIntegrationManagement } from "@/features/admin";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Kết nối KiotViet – Quản trị ${siteConfig.name}`,
};

export default function AdminKiotVietRoute() {
  return <KiotVietIntegrationManagement />;
}
