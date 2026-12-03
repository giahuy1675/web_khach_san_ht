namespace HotelManagement.Domain.Entities;

public class AmenityGroup : BaseEntity
{
    public string Name { get; set; } = string.Empty;

    public string? IconName { get; set; }

    public IList<Amenity> Amenities { get; private set; } = new List<Amenity>();

    public IList<RoomTypeAmenityGroup> RoomTypes { get; private set; } = new List<RoomTypeAmenityGroup>();
}
