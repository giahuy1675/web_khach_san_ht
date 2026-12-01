import type { Metadata } from "next";
import { StaffManagement } from "@/features/admin";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Nhân viên – Quản trị ${siteConfig.name}`,
};

export default function AdminStaffRoute() {
  return <StaffManagement />;
}
