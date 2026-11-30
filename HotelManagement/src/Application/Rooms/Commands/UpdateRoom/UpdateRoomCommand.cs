using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.Rooms.Models;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Rooms.Commands.UpdateRoom;

[Authorize(Roles = Roles.Administrator)]
public sealed record UpdateRoomCommand(
    int Id,
    string RoomNumber,
    int Floor,
    int RoomTypeId,
    string? Notes) : IRequest<RoomDto>;

public sealed class UpdateRoomCommandHandler(IApplicationDbContext context)
    : IRequestHandler<UpdateRoomCommand, RoomDto>
{
    public async Task<RoomDto> Handle(
        UpdateRoomCommand request,
        CancellationToken cancellationToken)
    {
        var room = await context.Rooms
            .Include(item => item.RoomType)
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken);

        if (room is null)
        {
            throw new NotFoundException(nameof(Room), $"Room with ID '{request.Id}' was not found.");
        }

        var roomType = await context.RoomTypes
            .FirstOrDefaultAsync(
                item => item.Id == request.RoomTypeId && item.IsActive,
                cancellationToken);

        if (roomType is null)
        {
            throw new NotFoundException(
                nameof(RoomType),
                $"Active room type with ID '{request.RoomTypeId}' was not found.");
        }

        var roomNumber = request.RoomNumber.Trim().ToUpperInvariant();
        if (await context.Rooms.AnyAsync(
                item => item.Id != request.Id && item.RoomNumber.ToLower() == roomNumber.ToLower(),
                cancellationToken))
        {
            throw new ResourceConflictException("A room with this number already exists.");
        }

        if (room.RoomTypeId != roomType.Id
            && await context.BookingRooms.AnyAsync(
                bookingRoom => bookingRoom.RoomId == room.Id,
                cancellationToken))
        {
            throw new ResourceConflictException(
                "The room type cannot be changed because this room has booking history.");
        }

        room.RoomNumber = roomNumber;
        room.Floor = request.Floor;
        room.RoomTypeId = roomType.Id;
        room.RoomType = roomType;
        room.Notes = request.Notes?.Trim();

        await context.SaveChangesAsync(cancellationToken);
        return RoomDto.FromEntity(room);
    }
}

public sealed class UpdateRoomCommandValidator : AbstractValidator<UpdateRoomCommand>
{
    public UpdateRoomCommandValidator()
    {
        RuleFor(command => command.Id).GreaterThan(0);
        RuleFor(command => command.RoomNumber).NotEmpty().MaximumLength(20);
        RuleFor(command => command.Floor).GreaterThanOrEqualTo(0);
        RuleFor(command => command.RoomTypeId).GreaterThan(0);
        RuleFor(command => command.Notes).MaximumLength(500);
    }
}
