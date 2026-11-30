using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.RoomTypes.Models;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.RoomTypes.Queries.GetRoomTypeById;

public sealed record GetRoomTypeByIdQuery(int Id) : IRequest<RoomTypeDto>;

public sealed class GetRoomTypeByIdQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetRoomTypeByIdQuery, RoomTypeDto>
{
    public async Task<RoomTypeDto> Handle(
        GetRoomTypeByIdQuery request,
        CancellationToken cancellationToken)
    {
        var roomType = await context.RoomTypes
            .AsNoTracking()
            .Where(item => item.Id == request.Id && item.IsActive)
            .Select(item => new RoomTypeDto(
                item.Id,
                item.Code,
                item.Name,
                item.Description,
                item.BasePricePerNight,
                item.AreaSqm,
                item.BedType,
                item.ViewType,
                item.MaxAdults,
                item.MaxChildren,
                item.MaxOccupancy,
                item.AllowsPets,
                item.Rooms.Count,
                item.IsActive))
            .FirstOrDefaultAsync(cancellationToken);

        return roomType
            ?? throw new NotFoundException(
                nameof(RoomType),
                $"Active room type with ID '{request.Id}' was not found.");
    }
}
