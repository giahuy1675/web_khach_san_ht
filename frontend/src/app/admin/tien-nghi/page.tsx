import type { Metadata } from "next";
import { AmenitiesManagement } from "@/features/admin";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Tiện nghi – Quản trị ${siteConfig.name}`,
};

export default function AdminAmenitiesRoute() {
  return <AmenitiesManagement />;
}
