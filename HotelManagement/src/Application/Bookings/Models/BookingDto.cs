using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;
using HotelManagement.Application.Bookings;
using HotelManagement.Application.RoomRatePlans.Models;

namespace HotelManagement.Application.Bookings.Models;

/// <summary>Represents a room included in a booking.</summary>
public sealed record BookingRoomDto(
    int Id,
    int RoomTypeId,
    string RoomTypeName,
    int? RoomId,
    string? RoomNumber,
    decimal PricePerNight,
    int Nights,
    IReadOnlyList<NightlyRateDto> NightlyRates,
    IReadOnlyList<PriceBreakdownDto> PriceBreakdown);

/// <summary>Represents a booking visible to its customer or hotel staff.</summary>
public sealed record BookingDto(
    int Id,
    string BookingCode,
    string GuestName,
    string GuestPhoneNumber,
    string? GuestEmail,
    DateOnly CheckInDate,
    DateOnly CheckOutDate,
    DateTimeOffset? CheckedInAt,
    DateTimeOffset? CheckedOutAt,
    int Adults,
    int Children,
    bool PetsIncluded,
    BookingStatus Status,
    decimal SubTotal,
    decimal DiscountAmount,
    decimal TotalAmount,
    decimal PaidAmount,
    string? SpecialRequests,
    IReadOnlyList<BookingRoomDto> Rooms,
    string? KiotVietOrderUuid = null,
    string? KiotVietOrderCode = null,
    DateTimeOffset? KiotVietSyncedAt = null,
    string? KiotVietSyncError = null)
{
    public static BookingDto FromEntity(Booking booking) => new(
        booking.Id,
        booking.BookingCode,
        booking.Guest.FullName,
        booking.Guest.PhoneNumber,
        booking.Guest.Email,
        booking.CheckInDate,
        booking.CheckOutDate,
        booking.CheckedInAt,
        booking.CheckedOutAt,
        booking.Adults,
        booking.Children,
        booking.PetsIncluded,
        booking.Status,
        booking.SubTotal,
        booking.DiscountAmount,
        booking.TotalAmount,
        booking.PaidAmount,
        booking.SpecialRequests,
        booking.BookingRooms
            .Select(ToBookingRoomDto)
            .ToList(),
        booking.KiotVietOrderUuid,
        booking.KiotVietOrderCode,
        booking.KiotVietSyncedAt,
        booking.KiotVietSyncError);

    private static BookingRoomDto ToBookingRoomDto(BookingRoom room)
    {
        var nightlyRates = room.NightlyRates
            .OrderBy(rate => rate.StayDate)
            .Select(rate => new NightlyRateDto(
                rate.StayDate,
                rate.SeasonName,
                rate.PricePerNight))
            .ToList();
        IReadOnlyList<PriceBreakdownDto> priceBreakdown = nightlyRates.Count == 0
            ? new[]
            {
                new PriceBreakdownDto(
                    "Giá cơ bản",
                    room.Nights,
                    room.PricePerNight,
                    room.PricePerNight * room.Nights)
            }
            : SeasonalRoomPricing.BuildPriceBreakdown(nightlyRates);

        return new BookingRoomDto(
            room.Id,
            room.RoomTypeId,
            room.RoomType.Name,
            room.RoomId,
            room.Room?.RoomNumber,
            room.PricePerNight,
            room.Nights,
            nightlyRates,
            priceBreakdown);
    }
}

/// <summary>Represents one page of bookings returned to hotel staff.</summary>
public sealed record PagedBookingsDto(
    IReadOnlyList<BookingDto> Items,
    int TotalCount,
    int PageNumber,
    int PageSize);

/// <summary>Represents an available room type for the requested dates and guests.</summary>
public sealed record RoomAvailabilityDto(
    int RoomTypeId,
    string Code,
    string Name,
    string Description,
    decimal PricePerNight,
    int AreaSqm,
    string BedType,
    string ViewType,
    int MaxAdults,
    int MaxChildren,
    int MaxOccupancy,
    bool AllowsPets,
    int AvailableRooms,
    int Nights,
    decimal TotalPrice,
    IReadOnlyList<PriceBreakdownDto> PriceBreakdown);
