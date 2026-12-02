namespace HotelManagement.Domain.Entities;

public class SeasonRoomTypeRate : BaseEntity
{
    public int RoomRateSeasonId { get; set; }

    public RoomRateSeason RoomRateSeason { get; set; } = null!;

    public int RoomTypeId { get; set; }

    public RoomType RoomType { get; set; } = null!;

    public decimal PricePerNight { get; set; }
}
