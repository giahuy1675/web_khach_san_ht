using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.Rooms.Models;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Rooms.Commands.CreateRoom;

[Authorize(Roles = Roles.Administrator)]
public sealed record CreateRoomCommand(
    string RoomNumber,
    int Floor,
    int RoomTypeId,
    string? Notes) : IRequest<RoomDto>;

public sealed class CreateRoomCommandHandler(IApplicationDbContext context)
    : IRequestHandler<CreateRoomCommand, RoomDto>
{
    public async Task<RoomDto> Handle(
        CreateRoomCommand request,
        CancellationToken cancellationToken)
    {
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
                room => room.RoomNumber.ToLower() == roomNumber.ToLower(),
                cancellationToken))
        {
            throw new ResourceConflictException("A room with this number already exists.");
        }

        var room = new Room
        {
            RoomNumber = roomNumber,
            Floor = request.Floor,
            RoomTypeId = roomType.Id,
            RoomType = roomType,
            Notes = request.Notes?.Trim()
        };

        context.Rooms.Add(room);
        await context.SaveChangesAsync(cancellationToken);

        return RoomDto.FromEntity(room);
    }
}

public sealed class CreateRoomCommandValidator : AbstractValidator<CreateRoomCommand>
{
    public CreateRoomCommandValidator()
    {
        RuleFor(command => command.RoomNumber).NotEmpty().MaximumLength(20);
        RuleFor(command => command.Floor).GreaterThanOrEqualTo(0);
        RuleFor(command => command.RoomTypeId).GreaterThan(0);
        RuleFor(command => command.Notes).MaximumLength(500);
    }
}
