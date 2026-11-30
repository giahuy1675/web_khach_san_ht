using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.RoomTypes.Models;

namespace HotelManagement.Application.RoomTypes.Queries.GetActiveRoomTypes;

public sealed record GetActiveRoomTypesQuery : IRequest<IReadOnlyList<RoomTypeDto>>;

public sealed class GetActiveRoomTypesQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetActiveRoomTypesQuery, IReadOnlyList<RoomTypeDto>>
{
    public async Task<IReadOnlyList<RoomTypeDto>> Handle(
        GetActiveRoomTypesQuery request,
        CancellationToken cancellationToken)
    {
        return await context.RoomTypes
            .AsNoTracking()
            .Where(roomType => roomType.IsActive)
            .OrderBy(roomType => roomType.BasePricePerNight)
            .Select(roomType => new RoomTypeDto(
                roomType.Id,
                roomType.Code,
                roomType.Name,
                roomType.Description,
                roomType.BasePricePerNight,
                roomType.AreaSqm,
                roomType.BedType,
                roomType.ViewType,
                roomType.MaxAdults,
                roomType.MaxChildren,
                roomType.MaxOccupancy,
                roomType.AllowsPets,
                roomType.Rooms.Count,
                roomType.IsActive,
                roomType.Amenities
                    .OrderBy(link => link.Amenity.Category)
                    .ThenBy(link => link.Amenity.Name)
                    .Select(link => new AmenityDto(
                        link.Amenity.Id,
                        link.Amenity.Category,
                        link.Amenity.Name,
                        link.Amenity.IconName))
                    .ToList()))
            .ToListAsync(cancellationToken);
    }
}
