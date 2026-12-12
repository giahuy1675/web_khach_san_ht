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
  basePricePerNight: number;
  areaSqm: number;
  bedType: string;
  viewType: string;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  allowsPets: boolean;
  roomCount: number;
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
  roomTypeId?: number;
  name: string;
  description: string;
  maxGuests: number;
  highlights: string[];
  gallery?: string[];
  amenities?: RoomAmenity[];
  hasDetailPage?: boolean;
};

export type RoomSearchCriteria = {
  checkInDate: string;
  checkOutDate: string;
  rooms: number;
  adults: number;
  children: number;
  petsIncluded: boolean;
};

export type RoomAvailabilityDto = {
  roomTypeId: number;
  name: string;
  pricePerNight: number;
  availableRooms: number;
  nights: number;
  totalPrice: number;
};

export type RoomSearchResult = {
  roomTypeId: number;
  room: Room;
  checkInDate: string;
  checkOutDate: string;
  pricePerNight: number;
  totalPrice: number;
  nights: number;
};
