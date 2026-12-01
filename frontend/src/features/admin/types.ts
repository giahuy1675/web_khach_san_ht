export type ManagedRoomType = {
  id: number;
  code: string;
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
  isActive: boolean;
  amenities: ManagedAmenity[];
};

export type ManagedAmenity = {
  id: number;
  category: string;
  name: string;
  iconName: string | null;
};

export type AmenityInput = {
  category: string;
  name: string;
  iconName: string | null;
};

export type RoomTypeInput = {
  code: string;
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
};

export type RoomTypeUpdateInput = RoomTypeInput & {
  isActive: boolean;
};

export type RoomStatus = "Available" | "Occupied" | "Cleaning" | "Maintenance";

export type ManagedRoom = {
  id: number;
  roomNumber: string;
  floor: number;
  status: RoomStatus;
  notes: string | null;
  roomTypeId: number;
  roomTypeName: string;
};

export type RoomInput = {
  roomNumber: string;
  floor: number;
  roomTypeId: number;
  notes: string | null;
};

export type BookingStatus = "Pending" | "Confirmed" | "CheckedIn" | "CheckedOut" | "Cancelled";

export type ManagedBookingRoom = {
  id: number;
  roomTypeId: number;
  roomTypeName: string;
  roomId: number | null;
  roomNumber: string | null;
  pricePerNight: number;
  nights: number;
};

export type ManagedBooking = {
  id: number;
  bookingCode: string;
  guestName: string;
  guestPhoneNumber: string;
  guestEmail: string | null;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  petsIncluded: boolean;
  status: BookingStatus;
  subTotal: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  specialRequests: string | null;
  rooms: ManagedBookingRoom[];
};

export type ManagedStaffAccount = {
  userId: string;
  email: string | null;
  isLockedOut: boolean;
};

export type CreateStaffInput = {
  email: string;
  password: string;
};
