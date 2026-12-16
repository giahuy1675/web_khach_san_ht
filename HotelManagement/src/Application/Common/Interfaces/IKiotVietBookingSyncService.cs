using HotelManagement.Application.Bookings.Models;

namespace HotelManagement.Application.Common.Interfaces;

public interface IKiotVietBookingSyncService
{
    Task<BookingDto?> SyncBookingCreatedAsync(int bookingId, CancellationToken cancellationToken);
}
