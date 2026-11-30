namespace HotelManagement.Domain.Entities;

public class RoomType : BaseAuditableEntity
{
    public string Code { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public decimal BasePricePerNight { get; set; }

    public int AreaSqm { get; set; }

    public string BedType { get; set; } = string.Empty;

    public string ViewType { get; set; } = string.Empty;

    public int MaxAdults { get; set; }

    public int MaxChildren { get; set; }

    public int MaxOccupancy { get; set; }

    public bool AllowsPets { get; set; }

    public bool IsActive { get; set; } = true;

    public IList<Room> Rooms { get; private set; } = new List<Room>();

    public IList<RoomImage> Images { get; private set; } = new List<RoomImage>();

    public IList<RoomTypeAmenity> Amenities { get; private set; } = new List<RoomTypeAmenity>();
}
