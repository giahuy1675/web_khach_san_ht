import type { Metadata } from "next";
import { SeasonalPricingManagement } from "@/features/admin";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Giá theo mùa – Quản trị ${siteConfig.name}`,
};

export default function AdminSeasonalPricingRoute() {
  return <SeasonalPricingManagement />;
}
