namespace HotelManagement.Domain.Entities;

public class Amenity : BaseEntity
{
    public int AmenityGroupId { get; set; }

    public AmenityGroup AmenityGroup { get; set; } = null!;

    public string Name { get; set; } = string.Empty;

    public string? IconName { get; set; }

}
