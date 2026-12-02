using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.Rooms.Models;

/// <summary>Active stay information linked to a physical room.</summary>
public sealed record RoomBookingSummaryDto(
    int Id,
    string BookingCode,
    string GuestName,
    string GuestPhoneNumber,
    DateOnly CheckInDate,
    DateOnly CheckOutDate,
    DateTimeOffset? CheckedInAt,
    DateTimeOffset? CheckedOutAt,
    BookingStatus Status)
{
    public static RoomBookingSummaryDto FromEntity(Booking booking) => new(
        booking.Id,
        booking.BookingCode,
        booking.Guest.FullName,
        booking.Guest.PhoneNumber,
        booking.CheckInDate,
        booking.CheckOutDate,
        booking.CheckedInAt,
        booking.CheckedOutAt,
        booking.Status);
}

/// <summary>Physical room information visible to hotel staff.</summary>
public sealed record RoomDto(
    int Id,
    string RoomNumber,
    int Floor,
    RoomStatus Status,
    string? Notes,
    int RoomTypeId,
    string RoomTypeName,
    RoomBookingSummaryDto? ActiveBooking = null)
{
    public static RoomDto FromEntity(Room room)
    {
        var activeBooking = room.BookingRooms
            .Select(bookingRoom => bookingRoom.Booking)
            .Where(booking => booking.Status == BookingStatus.CheckedIn)
            .OrderByDescending(booking => booking.CheckedInAt)
            .ThenByDescending(booking => booking.Id)
            .FirstOrDefault();

        return new RoomDto(
            room.Id,
            room.RoomNumber,
            room.Floor,
            room.Status,
            room.Notes,
            room.RoomTypeId,
            room.RoomType.Name,
            activeBooking is null ? null : RoomBookingSummaryDto.FromEntity(activeBooking));
    }
}
