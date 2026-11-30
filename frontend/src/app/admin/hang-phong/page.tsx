import type { Metadata } from "next";
import { RoomTypesManagement } from "@/features/admin";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Hạng phòng – Quản trị ${siteConfig.name}`,
};

export default function AdminRoomTypesRoute() {
  return <RoomTypesManagement />;
}
