using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Amenities.Models;

/// <summary>Information about a hotel amenity.</summary>
public sealed record AmenityDto(int Id, string Category, string Name, string? IconName)
{
    public static AmenityDto FromEntity(Amenity amenity) =>
        new(amenity.Id, amenity.AmenityGroup.Name, amenity.Name, amenity.IconName);
}
