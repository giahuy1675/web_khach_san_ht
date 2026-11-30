using HotelManagement.Application.Amenities.Models;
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
                item.IsActive,
                item.Amenities
                    .OrderBy(link => link.Amenity.Category)
                    .ThenBy(link => link.Amenity.Name)
                    .Select(link => new AmenityDto(
                        link.Amenity.Id,
                        link.Amenity.Category,
                        link.Amenity.Name,
                        link.Amenity.IconName))
                    .ToList()))
            .FirstOrDefaultAsync(cancellationToken);

        return roomType
            ?? throw new NotFoundException(
                nameof(RoomType),
                $"Active room type with ID '{request.Id}' was not found.");
    }
}
