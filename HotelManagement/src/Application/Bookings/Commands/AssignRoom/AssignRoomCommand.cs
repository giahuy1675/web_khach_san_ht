using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.Bookings.Commands.AssignRoom;

[Authorize(Roles = $"{Roles.Administrator},{Roles.Receptionist}")]
public sealed record AssignRoomCommand(int BookingId, int BookingRoomId, int RoomId) : IRequest;

public sealed class AssignRoomCommandHandler(IApplicationDbContext context)
    : IRequestHandler<AssignRoomCommand>
{
    public async Task Handle(AssignRoomCommand request, CancellationToken cancellationToken)
    {
        await using var transaction = await context.Database.BeginTransactionAsync(
            System.Data.IsolationLevel.Serializable,
            cancellationToken);

        var booking = await context.Bookings
            .Include(item => item.BookingRooms)
            .FirstOrDefaultAsync(item => item.Id == request.BookingId, cancellationToken);

        if (booking is null)
        {
            throw new NotFoundException(
                nameof(Booking),
                $"Booking with ID '{request.BookingId}' was not found.");
        }

        if (booking.Status is not BookingStatus.Pending and not BookingStatus.Confirmed)
        {
            throw new BookingConflictException("Rooms can only be assigned to pending or confirmed bookings.");
        }

        var bookingRoom = booking.BookingRooms.FirstOrDefault(room => room.Id == request.BookingRoomId);
        if (bookingRoom is null)
        {
            throw new NotFoundException(
                nameof(BookingRoom),
                $"Booking room with ID '{request.BookingRoomId}' was not found.");
        }

        var room = await context.Rooms
            .FirstOrDefaultAsync(item => item.Id == request.RoomId, cancellationToken);

        if (room is null)
        {
            throw new NotFoundException(
                nameof(Room),
                $"Room with ID '{request.RoomId}' was not found.");
        }

        if (room.RoomTypeId != bookingRoom.RoomTypeId)
        {
            throw new BookingConflictException("The selected room does not match the booked room type.");
        }

        if (room.Status is RoomStatus.Cleaning or RoomStatus.Maintenance)
        {
            throw new BookingConflictException("The selected room is not currently ready for guests.");
        }

        var hasOverlappingAssignment = await context.BookingRooms
            .AnyAsync(item => item.RoomId == room.Id
                && item.Id != bookingRoom.Id
                && item.Booking.CheckInDate < booking.CheckOutDate
                && item.Booking.CheckOutDate > booking.CheckInDate
                && (item.Booking.Status == BookingStatus.Pending
                    || item.Booking.Status == BookingStatus.Confirmed
                    || item.Booking.Status == BookingStatus.CheckedIn),
                cancellationToken);

        if (hasOverlappingAssignment)
        {
            throw new BookingConflictException("The selected room is already assigned to an overlapping booking.");
        }

        bookingRoom.RoomId = room.Id;
        bookingRoom.Room = room;
        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}
