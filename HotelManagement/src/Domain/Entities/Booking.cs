namespace HotelManagement.Domain.Entities;

public class Booking : BaseAuditableEntity
{
    public string BookingCode { get; set; } = string.Empty;

    public int GuestId { get; set; }

    public Guest Guest { get; set; } = null!;

    public DateOnly CheckInDate { get; set; }

    public DateOnly CheckOutDate { get; set; }

    public DateTimeOffset? CheckedInAt { get; set; }

    public DateTimeOffset? CheckedOutAt { get; set; }

    public int Adults { get; set; }

    public int Children { get; set; }

    public bool PetsIncluded { get; set; }

    public BookingStatus Status { get; set; } = BookingStatus.Pending;

    public decimal SubTotal { get; set; }

    public decimal DiscountAmount { get; set; }

    public decimal TotalAmount { get; set; }

    public decimal PaidAmount { get; set; }

    public int? DiscountCodeId { get; set; }

    public DiscountCode? DiscountCode { get; set; }

    public string? SpecialRequests { get; set; }

    public string? KiotVietOrderUuid { get; set; }

    public string? KiotVietOrderCode { get; set; }

    public DateTimeOffset? KiotVietSyncedAt { get; set; }

    public string? KiotVietSyncError { get; set; }

    public IList<BookingRoom> BookingRooms { get; private set; } = new List<BookingRoom>();

    public IList<Payment> Payments { get; private set; } = new List<Payment>();
}
