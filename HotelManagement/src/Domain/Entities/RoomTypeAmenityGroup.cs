namespace HotelManagement.Domain.Entities;

public class RoomTypeAmenityGroup
{
    public int RoomTypeId { get; set; }

    public RoomType RoomType { get; set; } = null!;

    public int AmenityGroupId { get; set; }

    public AmenityGroup AmenityGroup { get; set; } = null!;
}
