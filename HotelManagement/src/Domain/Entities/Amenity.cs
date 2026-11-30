namespace HotelManagement.Domain.Entities;

public class Amenity : BaseEntity
{
    public string Category { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string? IconName { get; set; }

    public IList<RoomTypeAmenity> RoomTypes { get; private set; } = new List<RoomTypeAmenity>();
}
