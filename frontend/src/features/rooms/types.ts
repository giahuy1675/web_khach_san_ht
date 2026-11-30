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
  name: string;
  description: string;
  areaSqm: number;
  bedType: string;
  viewType: string;
  maxOccupancy: number;
};

export type Room = {
  id: string;
  name: string;
  description: string;
  maxGuests: number;
  highlights: string[];
  gallery?: string[];
};
