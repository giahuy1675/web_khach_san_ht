"use client";

import { useRooms } from "../hooks/useRooms";
import type { Room } from "../types";
import RecommendedRooms from "./RecommendedRooms";
import RoomAmenities from "./RoomAmenities";
import RoomDetailIntro from "./RoomDetailIntro";
import RoomsBreadcrumb from "./RoomsBreadcrumb";
import RoomsGallery from "./RoomsGallery";

export default function RoomDetailContent({ room, otherRooms }: { room: Room; otherRooms: Room[] }) {
  const { rooms, isLoading, error } = useRooms();
  const images = rooms.find((item) => item.id === room.id)?.gallery ?? [];
  const recommendations = otherRooms.map((item) => ({
    ...item,
    gallery: rooms.find((candidate) => candidate.id === item.id)?.gallery ?? [],
  }));

  return (
    <>
      <RoomsBreadcrumb currentLabel={room.name} />
      <RoomsGallery images={images} roomName={room.name} isLoading={isLoading} error={error} />
      <RoomDetailIntro room={room} />
      <RoomAmenities />
      <RecommendedRooms rooms={recommendations} />
    </>
  );
}
