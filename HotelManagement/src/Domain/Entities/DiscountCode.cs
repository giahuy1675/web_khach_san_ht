namespace HotelManagement.Domain.Entities;

public class DiscountCode : BaseAuditableEntity
{
    public string Code { get; set; } = string.Empty;

    public string? Description { get; set; }

    public DiscountType DiscountType { get; set; } = DiscountType.Percentage;

    public decimal DiscountValue { get; set; }

    public decimal? MinOrderAmount { get; set; }

    public DateTimeOffset ValidFrom { get; set; }

    public DateTimeOffset ValidTo { get; set; }

    public int? MaxUsageCount { get; set; }

    public int UsedCount { get; set; }

    public bool IsActive { get; set; } = true;

    public IList<Booking> Bookings { get; private set; } = new List<Booking>();
}
