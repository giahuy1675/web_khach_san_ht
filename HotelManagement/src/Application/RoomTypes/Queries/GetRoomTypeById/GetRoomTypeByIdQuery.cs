using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.RoomTypes.Models;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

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
                item.Id.ToString(),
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
                item.AmenityGroups
                    .SelectMany(link => link.AmenityGroup.Amenities)
                    .OrderBy(amenity => amenity.AmenityGroup.Name)
                    .ThenBy(amenity => amenity.Name)
                    .Select(amenity => new AmenityDto(
                        amenity.Id,
                        amenity.AmenityGroup.Name,
                        amenity.Name,
                        amenity.IconName))
                    .ToList(),
                item.LegacyCode,
                item.AmenityGroups.Select(link => link.AmenityGroupId).ToList())
            {
                ImageUrls = context.CloudinaryImages
                    .Where(image => image.OwnerType == ImageOwnerType.RoomType && image.OwnerId == item.Id)
                    .OrderBy(image => image.DisplayOrder)
                    .ThenBy(image => image.Id)
                    .Select(image => image.SecureUrl)
                    .ToList()
            })
            .FirstOrDefaultAsync(cancellationToken);

        return roomType
            ?? throw new NotFoundException(
                nameof(RoomType),
                $"Active room type with ID '{request.Id}' was not found.");
    }
}
