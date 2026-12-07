export type RoomDto = {
  roomId: string;
  name: string;
  description: string;
  maxOccupancy: number;
  // Thứ tự cố định: [tầm nhìn, loại giường, diện tích]
  highlights: string[];
  gallery?: string[];
};

export type PublicRoomTypeDto = {
  id: number;
  code: string;
  legacyCode: string | null;
  name: string;
  description: string;
  areaSqm: number;
  bedType: string;
  viewType: string;
  maxOccupancy: number;
  amenities: RoomAmenity[];
  imageUrls: string[];
};

export type RoomAmenity = {
  id: number;
  name: string;
  iconName: string | null;
};

export type Room = {
  id: string;
  name: string;
  description: string;
  maxGuests: number;
  highlights: string[];
  gallery?: string[];
  amenities?: RoomAmenity[];
  hasDetailPage?: boolean;
};
