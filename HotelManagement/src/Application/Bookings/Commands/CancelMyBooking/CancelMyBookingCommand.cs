using System.Data;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.Bookings.Commands.CancelMyBooking;

[Authorize(Roles = Roles.Customer)]
public sealed record CancelMyBookingCommand(int BookingId) : IRequest;

public sealed class CancelMyBookingCommandHandler(
    IApplicationDbContext context,
    IUser user) : IRequestHandler<CancelMyBookingCommand>
{
    public async Task Handle(CancelMyBookingCommand request, CancellationToken cancellationToken)
    {
        var userId = user.Id;
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new UnauthorizedAccessException();
        }

        await using var transaction = await context.Database.BeginTransactionAsync(
            IsolationLevel.Serializable,
            cancellationToken);

        var booking = await context.Bookings
            .Include(item => item.Guest)
            .FirstOrDefaultAsync(
                item => item.Id == request.BookingId && item.Guest.UserId == userId,
                cancellationToken);

        if (booking is null)
        {
            throw new NotFoundException(
                nameof(Booking),
                $"Booking with ID '{request.BookingId}' was not found.");
        }

        if (booking.Status is not BookingStatus.Pending and not BookingStatus.Confirmed)
        {
            throw new BookingConflictException("Only pending or confirmed bookings can be cancelled by the customer.");
        }

        booking.Status = BookingStatus.Cancelled;
        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}
