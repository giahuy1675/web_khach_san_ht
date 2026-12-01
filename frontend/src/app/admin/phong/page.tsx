import type { Metadata } from "next";
import { RoomsManagement } from "@/features/admin";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Phòng – Quản trị ${siteConfig.name}`,
};

export default function AdminRoomsRoute() {
  return <RoomsManagement />;
}
