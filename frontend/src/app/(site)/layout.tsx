import type { ReactNode } from "react";
import { OtherPagesBookingActions } from "@/features/booking-search";
import SiteLayout from "@/shared/components/layout/SiteLayout";

export default function WebsiteLayout({ children }: { children: ReactNode }) {
  return <SiteLayout>{children}<OtherPagesBookingActions /></SiteLayout>;
}
