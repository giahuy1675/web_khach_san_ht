using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.RoomTypes.Commands.DeactivateRoomType;

[Authorize(Roles = Roles.Administrator)]
public sealed record DeactivateRoomTypeCommand(int Id) : IRequest;

public sealed class DeactivateRoomTypeCommandHandler(IApplicationDbContext context)
    : IRequestHandler<DeactivateRoomTypeCommand>
{
    public async Task Handle(
        DeactivateRoomTypeCommand request,
        CancellationToken cancellationToken)
    {
        var roomType = await context.RoomTypes
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken);

        if (roomType is null)
        {
            throw new NotFoundException(
                nameof(RoomType),
                $"Room type with ID '{request.Id}' was not found.");
        }

        roomType.IsActive = false;
        await context.SaveChangesAsync(cancellationToken);
    }
}
