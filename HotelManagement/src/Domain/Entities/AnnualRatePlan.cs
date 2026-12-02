namespace HotelManagement.Domain.Entities;

public class AnnualRatePlan : BaseAuditableEntity
{
    public int Year { get; set; }

    public int Version { get; set; }

    public AnnualRatePlanStatus Status { get; set; } = AnnualRatePlanStatus.Draft;

    public DateTimeOffset? PublishedAt { get; set; }

    public IList<RoomRateSeason> Seasons { get; private set; } = new List<RoomRateSeason>();
}
