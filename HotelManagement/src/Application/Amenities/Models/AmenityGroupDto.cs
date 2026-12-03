using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Amenities.Models;

/// <summary>An amenity group, its details, and its assigned room type if any.</summary>
public sealed record AmenityGroupDto(
    int Id, string Name, string? IconName, IReadOnlyList<AmenityDto> Amenities, int? RoomTypeId)
{
    public static AmenityGroupDto FromEntity(AmenityGroup group) => new(
        group.Id, group.Name, group.IconName,
        group.Amenities.OrderBy(item => item.Name)
            .Select(item => new AmenityDto(item.Id, group.Name, item.Name, item.IconName)).ToList(),
        group.RoomTypes.Select(link => (int?)link.RoomTypeId).SingleOrDefault());
}
