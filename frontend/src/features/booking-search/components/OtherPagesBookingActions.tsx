"use client";

import { usePathname } from "next/navigation";
import BookingSearchBar from "./BookingSearchBar";

export default function OtherPagesBookingActions() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <BookingSearchBar key={pathname} floatingOnly />;
}
