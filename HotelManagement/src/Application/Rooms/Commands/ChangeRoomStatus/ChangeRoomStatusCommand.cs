using System.Data;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.Rooms.Commands.ChangeRoomStatus;

[Authorize(Roles = $"{Roles.Administrator},{Roles.Receptionist}")]
public sealed record ChangeRoomStatusCommand(int Id, RoomStatus Status) : IRequest;

public sealed class ChangeRoomStatusCommandHandler(IApplicationDbContext context)
    : IRequestHandler<ChangeRoomStatusCommand>
{
    public async Task Handle(
        ChangeRoomStatusCommand request,
        CancellationToken cancellationToken)
    {
        await using var transaction = await context.Database.BeginTransactionAsync(
            IsolationLevel.Serializable,
            cancellationToken);

        var room = await context.Rooms
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken);

        if (room is null)
        {
            throw new NotFoundException(nameof(Room), $"Room with ID '{request.Id}' was not found.");
        }

        if (room.Status == request.Status)
        {
            await transaction.CommitAsync(cancellationToken);
            return;
        }

        if (room.Status == RoomStatus.Occupied || request.Status == RoomStatus.Occupied)
        {
            throw new ResourceConflictException(
                "Occupied status is controlled by booking check-in and check-out.");
        }

        if (await context.BookingRooms.AnyAsync(
                bookingRoom => bookingRoom.RoomId == room.Id
                    && bookingRoom.Booking.Status == BookingStatus.CheckedIn,
                cancellationToken))
        {
            throw new ResourceConflictException(
                "A room assigned to a checked-in guest cannot be marked for cleaning or maintenance.");
        }

        room.Status = request.Status;
        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}

public sealed class ChangeRoomStatusCommandValidator : AbstractValidator<ChangeRoomStatusCommand>
{
    public ChangeRoomStatusCommandValidator()
    {
        RuleFor(command => command.Id).GreaterThan(0);
        RuleFor(command => command.Status).IsInEnum();
    }
}
