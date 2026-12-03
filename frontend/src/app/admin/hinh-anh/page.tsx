import type { Metadata } from "next";
import { CloudinaryImagesManagement } from "@/features/admin";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Thư viện ảnh – Quản trị ${siteConfig.name}`,
};

export default function AdminImagesRoute() {
  return <CloudinaryImagesManagement />;
}
