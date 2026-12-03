using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace HotelManagement.Application.Rooms.Commands.DeleteRoom;

[Authorize(Roles = Roles.Administrator)]
public sealed record DeleteRoomCommand(int Id) : IRequest;

public sealed class DeleteRoomCommandHandler(
    IApplicationDbContext context,
    ICloudinaryImageService cloudinary)
    : IRequestHandler<DeleteRoomCommand>
{
    public async Task Handle(DeleteRoomCommand request, CancellationToken cancellationToken)
    {
        var room = await context.Rooms
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken);

        if (room is null)
        {
            throw new NotFoundException(nameof(Room), $"Room with ID '{request.Id}' was not found.");
        }

        if (await context.BookingRooms.AnyAsync(
                bookingRoom => bookingRoom.RoomId == room.Id,
                cancellationToken))
        {
            throw new ResourceConflictException(
                "A room with booking history cannot be deleted. Mark it for maintenance instead.");
        }

        var images = await context.CloudinaryImages
            .Where(image =>
                image.OwnerType == ImageOwnerType.Room
                && image.OwnerId == room.Id)
            .ToListAsync(cancellationToken);

        foreach (var image in images)
        {
            await cloudinary.DeleteAsync(image.PublicId, cancellationToken);
        }

        context.CloudinaryImages.RemoveRange(images);
        context.Rooms.Remove(room);
        await context.SaveChangesAsync(cancellationToken);
    }
}
