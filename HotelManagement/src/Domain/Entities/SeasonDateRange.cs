namespace HotelManagement.Domain.Entities;

public class SeasonDateRange : BaseEntity
{
    public int RoomRateSeasonId { get; set; }

    public RoomRateSeason RoomRateSeason { get; set; } = null!;

    public DateOnly StartDate { get; set; }

    public DateOnly EndDate { get; set; }
}
