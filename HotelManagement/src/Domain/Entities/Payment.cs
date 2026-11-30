namespace HotelManagement.Domain.Entities;

public class Payment : BaseAuditableEntity
{
    public int BookingId { get; set; }

    public Booking Booking { get; set; } = null!;

    public decimal Amount { get; set; }

    public PaymentMethod PaymentMethod { get; set; }

    public PaymentType PaymentType { get; set; }

    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;

    public string? TransactionReference { get; set; }

    public DateTimeOffset PaidAt { get; set; }

    public string? Notes { get; set; }
}
