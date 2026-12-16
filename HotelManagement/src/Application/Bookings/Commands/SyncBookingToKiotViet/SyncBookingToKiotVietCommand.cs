using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Bookings.Commands.SyncBookingToKiotViet;

[Authorize(Roles = $"{Roles.Administrator},{Roles.Receptionist}")]
public sealed record SyncBookingToKiotVietCommand(int BookingId) : IRequest<BookingDto>;

public sealed class SyncBookingToKiotVietCommandHandler(
    IKiotVietBookingSyncService kiotVietSyncService) : IRequestHandler<SyncBookingToKiotVietCommand, BookingDto>
{
    public async Task<BookingDto> Handle(SyncBookingToKiotVietCommand request, CancellationToken cancellationToken)
    {
        var result = await kiotVietSyncService.SyncBookingCreatedAsync(request.BookingId, cancellationToken);
        if (result is null)
        {
            throw new NotFoundException(nameof(Booking), $"Booking with ID '{request.BookingId}' was not found.");
        }

        return result;
    }
}
