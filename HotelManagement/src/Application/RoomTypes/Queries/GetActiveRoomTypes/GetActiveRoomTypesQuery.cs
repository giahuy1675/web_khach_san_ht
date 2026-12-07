using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.RoomTypes.Models;
using HotelManagement.Domain.Enums;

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
                roomType.AmenityGroups.Select(link => link.AmenityGroupId).ToList())
            {
                ImageUrls = context.CloudinaryImages
                    .Where(image => image.OwnerType == ImageOwnerType.RoomType && image.OwnerId == roomType.Id)
                    .OrderBy(image => image.DisplayOrder)
                    .ThenBy(image => image.Id)
                    .Select(image => image.SecureUrl)
                    .ToList()
            })
            .ToListAsync(cancellationToken);
    }
}
