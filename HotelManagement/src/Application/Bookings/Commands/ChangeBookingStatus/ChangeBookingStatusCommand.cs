using System.Data;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.Bookings.Commands.ChangeBookingStatus;

[Authorize(Roles = $"{Roles.Administrator},{Roles.Receptionist}")]
public sealed record ChangeBookingStatusCommand(int BookingId, BookingStatus Status) : IRequest;

public sealed class ChangeBookingStatusCommandHandler(IApplicationDbContext context)
    : IRequestHandler<ChangeBookingStatusCommand>
{
    public async Task Handle(ChangeBookingStatusCommand request, CancellationToken cancellationToken)
    {
        await using var transaction = await context.Database.BeginTransactionAsync(
            IsolationLevel.Serializable,
            cancellationToken);

        var booking = await context.Bookings
            .Include(item => item.BookingRooms)
                .ThenInclude(room => room.Room)
            .FirstOrDefaultAsync(item => item.Id == request.BookingId, cancellationToken);

        if (booking is null)
        {
            throw new NotFoundException(
                nameof(Booking),
                $"Booking with ID '{request.BookingId}' was not found.");
        }

        var canTransition = (booking.Status, request.Status) switch
        {
            (BookingStatus.Pending, BookingStatus.Confirmed or BookingStatus.Cancelled) => true,
            (BookingStatus.Confirmed, BookingStatus.Cancelled) => true,
            (BookingStatus.Confirmed, BookingStatus.CheckedIn) =>
                booking.BookingRooms.Count > 0
                && booking.BookingRooms.All(room =>
                    room.RoomId.HasValue
                    && room.Room is not null
                    && room.Room.Status is not RoomStatus.Cleaning and not RoomStatus.Maintenance),
            (BookingStatus.CheckedIn, BookingStatus.CheckedOut) => true,
            _ => false
        };

        if (!canTransition)
        {
            throw new BookingConflictException($"Cannot change a booking from {booking.Status} to {request.Status}.");
        }

        if (request.Status == BookingStatus.CheckedIn)
        {
            var today = DateOnly.FromDateTime(DateTime.Today);
            if (today < booking.CheckInDate || today >= booking.CheckOutDate)
            {
                throw new BookingConflictException("Check-in is only allowed between the booking's check-in and check-out dates.");
            }

            foreach (var bookingRoom in booking.BookingRooms)
            {
                bookingRoom.Room!.Status = RoomStatus.Occupied;
            }

            booking.CheckedInAt = DateTimeOffset.UtcNow;
        }
        else if (request.Status == BookingStatus.CheckedOut)
        {
            foreach (var bookingRoom in booking.BookingRooms)
            {
                bookingRoom.Room!.Status = RoomStatus.Available;
            }

            booking.CheckedOutAt = DateTimeOffset.UtcNow;
        }

        booking.Status = request.Status;
        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}
