import type { Metadata } from "next";
import { BookingsManagement } from "@/features/admin";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Đặt phòng – Quản trị ${siteConfig.name}`,
};

export default function AdminBookingsRoute() {
  return <BookingsManagement />;
}
