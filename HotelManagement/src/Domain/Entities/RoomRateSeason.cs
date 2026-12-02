namespace HotelManagement.Domain.Entities;

public class RoomRateSeason : BaseEntity
{
    public int AnnualRatePlanId { get; set; }

    public AnnualRatePlan AnnualRatePlan { get; set; } = null!;

    public string Name { get; set; } = string.Empty;

    public IList<SeasonDateRange> DateRanges { get; private set; } = new List<SeasonDateRange>();

    public IList<SeasonRoomTypeRate> RoomTypeRates { get; private set; } = new List<SeasonRoomTypeRate>();
}
