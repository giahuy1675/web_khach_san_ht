namespace HotelManagement.Domain.Entities;

public class Room : BaseAuditableEntity
{
    public string RoomNumber { get; set; } = string.Empty;

    public int Floor { get; set; }

    public RoomStatus Status { get; set; } = RoomStatus.Available;

    public string? Notes { get; set; }

    public int RoomTypeId { get; set; }

    public RoomType RoomType { get; set; } = null!;

    public IList<BookingRoom> BookingRooms { get; private set; } = new List<BookingRoom>();
}
