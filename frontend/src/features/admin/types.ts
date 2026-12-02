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

export type ManagedRoomBooking = {
  id: number;
  bookingCode: string;
  guestName: string;
  guestPhoneNumber: string;
  checkInDate: string;
  checkOutDate: string;
  checkedInAt: string | null;
  checkedOutAt: string | null;
  status: BookingStatus;
};

export type ManagedRoom = {
  id: number;
  roomNumber: string;
  floor: number;
  status: RoomStatus;
  notes: string | null;
  roomTypeId: number;
  roomTypeName: string;
  activeBooking?: ManagedRoomBooking | null;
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
  checkedInAt: string | null;
  checkedOutAt: string | null;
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

export type RoomAvailabilitySearch = {
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  petsIncluded: boolean;
};

export type AvailableRoomType = {
  roomTypeId: number;
  name: string;
  pricePerNight: number;
  availableRooms: number;
};

export type CreateBookingInput = RoomAvailabilitySearch & {
  roomTypeId: number;
  guestFullName: string;
  guestPhoneNumber: string;
  guestEmail: string | null;
  specialRequests: string | null;
};

export type CreateBookingFormValues = Omit<
  CreateBookingInput,
  "roomTypeId" | "guestEmail" | "specialRequests"
> & {
  roomTypeId?: number;
  guestEmail?: string;
  specialRequests?: string;
};

export type StaffBookingsQuery = {
  search?: string;
  status?: BookingStatus;
  checkInFrom?: string;
  checkInTo?: string;
  checkOutFrom?: string;
  checkOutTo?: string;
  pageNumber: number;
  pageSize: number;
};

export type BookingDateRange = [string, string] | null;

export type StaffBookingsPage = {
  items: ManagedBooking[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  isLegacyApi: boolean;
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
