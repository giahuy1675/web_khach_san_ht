using HotelManagement.Application.Amenities.Models;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.RoomTypes.Models;

/// <summary>Room category information returned by the room type API.</summary>
public sealed record RoomTypeDto(
    int Id,
    string Code,
    string Name,
    string Description,
    decimal BasePricePerNight,
    int AreaSqm,
    string BedType,
    string ViewType,
    int MaxAdults,
    int MaxChildren,
    int MaxOccupancy,
    bool AllowsPets,
    int RoomCount,
    bool IsActive,
    IReadOnlyList<AmenityDto> Amenities)
{
    public static RoomTypeDto FromEntity(RoomType roomType) => new(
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
            .Select(link => AmenityDto.FromEntity(link.Amenity))
            .ToList());
}
