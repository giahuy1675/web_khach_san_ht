using HotelManagement.Application.Amenities.Models;
using HotelManagement.Domain.Entities;
using System.Text.Json.Serialization;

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
    IReadOnlyList<AmenityDto> Amenities,
    string? LegacyCode,
    IReadOnlyList<int> AmenityGroupIds)
{
    /// <summary>Public image URLs in display order.</summary>
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public IReadOnlyList<string>? ImageUrls { get; init; }

    public static RoomTypeDto FromEntity(RoomType roomType) => new(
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
            .OrderBy(item => item.AmenityGroup.Name)
            .ThenBy(item => item.Name)
            .Select(AmenityDto.FromEntity)
            .ToList(),
        roomType.LegacyCode,
        roomType.AmenityGroups.Select(link => link.AmenityGroupId).ToList());
}
