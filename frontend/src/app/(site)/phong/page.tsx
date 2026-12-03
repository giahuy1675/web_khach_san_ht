import type { Metadata } from "next";
import { roomsPageContent } from "@/config/roomsPage";
import { HotelBrands } from "@/features/hotel-brands";
import { RoomLinkList, RoomsBreadcrumb } from "@/features/rooms";

export const metadata: Metadata = {
  title: roomsPageContent.metaTitle,
  description: roomsPageContent.metaDescription,
};

export default function RoomsPage() {
  return (
    <>
      <RoomsBreadcrumb />
      <RoomLinkList />
      <HotelBrands />
    </>
  );
}
