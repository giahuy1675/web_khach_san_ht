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
  amenityGroupIds: number[];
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

export type ManagedAmenityGroup = {
  id: number;
  name: string;
  iconName: string | null;
  amenities: ManagedAmenity[];
  roomTypeId: number | null;
};

export type AmenityGroupInput = {
  name: string;
  iconName: string;
  items: { id: number | null; name: string }[];
};

export type RoomTypeInput = {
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

export type RoomTypeEditorFormValues = RoomTypeUpdateInput & {
  amenityGroupIds: number[];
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

export type PriceBreakdown = {
  seasonName: string;
  nights: number;
  pricePerNight: number;
  totalPrice: number;
};

export type NightlyRate = {
  stayDate: string;
  seasonName: string;
  pricePerNight: number;
};

export type ManagedBookingRoom = {
  id: number;
  roomTypeId: number;
  roomTypeName: string;
  roomId: number | null;
  roomNumber: string | null;
  pricePerNight: number;
  nights: number;
  nightlyRates: NightlyRate[];
  priceBreakdown: PriceBreakdown[];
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
  kiotVietOrderUuid?: string | null;
  kiotVietOrderCode?: string | null;
  kiotVietSyncedAt?: string | null;
  kiotVietSyncError?: string | null;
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
  nights: number;
  totalPrice: number;
  priceBreakdown: PriceBreakdown[];
};

export type CreateBookingInput = RoomAvailabilitySearch & {
  roomTypeId: number;
  guestFullName: string;
  guestPhoneNumber: string;
  guestEmail: string | null;
  specialRequests: string | null;
  expectedTotalAmount: number;
  expectedPriceBreakdown: PriceBreakdown[];
};

export type CreateBookingFormValues = Omit<
  CreateBookingInput,
  | "roomTypeId"
  | "guestEmail"
  | "specialRequests"
  | "expectedTotalAmount"
  | "expectedPriceBreakdown"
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

export type SeasonDateRange = {
  startDate: string;
  endDate: string;
};

export type SeasonRoomTypeRate = {
  roomTypeId: number;
  pricePerNight: number;
};

export type RoomRateSeason = {
  id: number;
  name: string;
  dateRanges: SeasonDateRange[];
  roomTypeRates: SeasonRoomTypeRate[];
};

export type AnnualRatePlan = {
  id: number;
  year: number;
  version: number;
  status: "Draft" | "Published" | "Archived";
  publishedAt: string | null;
  seasons: RoomRateSeason[];
};

export type AnnualRatePlanYear = {
  year: number;
  publishedPlan: AnnualRatePlan | null;
  draftPlan: AnnualRatePlan | null;
};

export type AnnualRatePlanSummary = {
  year: number;
  publishedVersion: number | null;
  draftVersion: number | null;
  lastModified: string;
};

export type RoomRateSeasonInput = Omit<RoomRateSeason, "id">;

export type SeasonalPricingFormValues = {
  seasons: Array<{
    name: string;
    dateRanges: Array<{
      startDate?: string;
      endDate?: string;
    }>;
    roomTypeRates: Array<{
      pricePerNight?: number;
    }>;
  }>;
};

export type KiotVietIntegration = {
  id: number;
  connectionName: string;
  retailer: string;
  clientId: string | null;
  publicApiKeyMasked: string;
  baseUrl: string;
  isActive: boolean;
  lastTestedAt: string | null;
  lastTestSucceeded: boolean | null;
  lastTestMessage: string | null;
  remoteRetailerId: number | null;
  remoteBranchSummary: string | null;
  lastModified: string;
};

export type KiotVietBranch = {
  id: number;
  name: string;
  retailerId: number;
  locationName: string | null;
  isActive: boolean;
};

export type KiotVietConnectionTestResult = {
  isSuccess: boolean;
  statusCode: number;
  message: string;
  retailerId: number | null;
  branches: KiotVietBranch[];
};

export type KiotVietTestResponse = {
  result: KiotVietConnectionTestResult;
  config: KiotVietIntegration | null;
};

export type CreateKiotVietIntegrationInput = {
  connectionName: string;
  retailer: string;
  clientId: string | null;
  publicApiKey: string;
  baseUrl: string | null;
  isActive: boolean;
};

export type UpdateKiotVietIntegrationInput = {
  connectionName: string;
  retailer: string;
  clientId: string | null;
  publicApiKey: string | null;
  baseUrl: string | null;
  isActive: boolean;
};

export type KiotVietRoomClass = {
  id: number;
  branchId: number;
  code: string;
  name: string;
  pricePerNight: number;
  version: number;
  totalAvailableRoom: number;
};

export type KiotVietRoomMapping = {
  roomTypeId: number;
  roomTypeName: string;
  kiotVietBranchId: number | null;
  kiotVietRoomClassId: number | null;
  kiotVietRoomClassName: string | null;
  kiotVietRoomClassVersion: number;
};

export type KiotVietRoomMappingOverview = {
  integrationConfigId: number;
  isRemoteSuccess: boolean;
  message: string;
  remoteRoomClasses: KiotVietRoomClass[];
  mappings: KiotVietRoomMapping[];
};

export type SaveKiotVietRoomMappingItem = {
  roomTypeId: number;
  kiotVietBranchId: number;
  kiotVietRoomClassId: number;
  kiotVietRoomClassName: string;
  kiotVietRoomClassVersion: number;
};

