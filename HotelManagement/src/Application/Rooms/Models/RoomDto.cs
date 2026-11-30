using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.Rooms.Models;

/// <summary>Physical room information visible to hotel staff.</summary>
public sealed record RoomDto(
    int Id,
    string RoomNumber,
    int Floor,
    RoomStatus Status,
    string? Notes,
    int RoomTypeId,
    string RoomTypeName)
{
    public static RoomDto FromEntity(Room room) => new(
        room.Id,
        room.RoomNumber,
        room.Floor,
        room.Status,
        room.Notes,
        room.RoomTypeId,
        room.RoomType.Name);
}
