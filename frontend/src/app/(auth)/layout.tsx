import type { ReactNode } from "react";
import { AuthShell } from "@/features/auth";
import { OtherPagesBookingActions } from "@/features/booking-search";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <AuthShell>{children}<OtherPagesBookingActions /></AuthShell>;
}
