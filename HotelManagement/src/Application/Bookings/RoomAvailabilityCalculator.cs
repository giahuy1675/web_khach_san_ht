using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace HotelManagement.Application.Bookings;

internal static class RoomAvailabilityCalculator
{
    public static async Task<IReadOnlyDictionary<int, int>> GetAvailableCountsAsync(
        IApplicationDbContext context,
        IReadOnlyCollection<int> roomTypeIds,
        DateOnly checkInDate,
        DateOnly checkOutDate,
        CancellationToken cancellationToken)
    {
        if (roomTypeIds.Count == 0)
        {
            return new Dictionary<int, int>();
        }

        var inventory = await context.Rooms
            .Where(room => roomTypeIds.Contains(room.RoomTypeId)
                && room.Status != RoomStatus.Cleaning
                && room.Status != RoomStatus.Maintenance)
            .GroupBy(room => room.RoomTypeId)
            .Select(group => new { RoomTypeId = group.Key, Count = group.Count() })
            .ToDictionaryAsync(item => item.RoomTypeId, item => item.Count, cancellationToken);

        var reservations = await context.BookingRooms
            .Where(room => roomTypeIds.Contains(room.RoomTypeId)
                && (room.RoomId == null
                    || (room.Room!.Status != RoomStatus.Cleaning && room.Room.Status != RoomStatus.Maintenance))
                && room.Booking.CheckInDate < checkOutDate
                && room.Booking.CheckOutDate > checkInDate
                && (room.Booking.Status == BookingStatus.Pending
                    || room.Booking.Status == BookingStatus.Confirmed
                    || room.Booking.Status == BookingStatus.CheckedIn))
            .GroupBy(room => room.RoomTypeId)
            .Select(group => new { RoomTypeId = group.Key, Count = group.Count() })
            .ToDictionaryAsync(item => item.RoomTypeId, item => item.Count, cancellationToken);

        return roomTypeIds.ToDictionary(
            roomTypeId => roomTypeId,
            roomTypeId => Math.Max(
                0,
                inventory.GetValueOrDefault(roomTypeId) - reservations.GetValueOrDefault(roomTypeId)));
    }
}
