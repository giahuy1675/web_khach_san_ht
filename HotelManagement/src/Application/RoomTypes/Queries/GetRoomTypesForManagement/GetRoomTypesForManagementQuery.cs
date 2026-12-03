using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.RoomTypes.Models;
using HotelManagement.Domain.Constants;

namespace HotelManagement.Application.RoomTypes.Queries.GetRoomTypesForManagement;

[Authorize(Roles = Roles.Administrator)]
public sealed record GetRoomTypesForManagementQuery(bool IncludeInactive)
    : IRequest<IReadOnlyList<RoomTypeDto>>;

public sealed class GetRoomTypesForManagementQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetRoomTypesForManagementQuery, IReadOnlyList<RoomTypeDto>>
{
    public async Task<IReadOnlyList<RoomTypeDto>> Handle(
        GetRoomTypesForManagementQuery request,
        CancellationToken cancellationToken)
    {
        var query = context.RoomTypes.AsNoTracking();
        if (!request.IncludeInactive)
        {
            query = query.Where(roomType => roomType.IsActive);
        }

        return await query
            .OrderBy(roomType => roomType.Name)
            .Select(roomType => new RoomTypeDto(
                roomType.Id,
                roomType.Id.ToString(),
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
                roomType.AmenityGroups
                    .SelectMany(link => link.AmenityGroup.Amenities)
                    .OrderBy(amenity => amenity.AmenityGroup.Name)
                    .ThenBy(amenity => amenity.Name)
                    .Select(amenity => new AmenityDto(
                        amenity.Id,
                        amenity.AmenityGroup.Name,
                        amenity.Name,
                        amenity.IconName))
                    .ToList(),
                roomType.LegacyCode,
                roomType.AmenityGroups.Select(link => link.AmenityGroupId).ToList()))
            .ToListAsync(cancellationToken);
    }
}
