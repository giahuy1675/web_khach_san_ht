import type { ReactNode } from "react";
import SiteLayout from "@/shared/components/layout/SiteLayout";

export default function WebsiteLayout({ children }: { children: ReactNode }) {
  return <SiteLayout>{children}</SiteLayout>;
}
