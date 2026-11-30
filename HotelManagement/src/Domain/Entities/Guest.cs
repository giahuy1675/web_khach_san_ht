namespace HotelManagement.Domain.Entities;

public class Guest : BaseAuditableEntity
{
    public string FullName { get; set; } = string.Empty;

    public string PhoneNumber { get; set; } = string.Empty;

    public string? Email { get; set; }

    public string? IdentityNumber { get; set; }

    public string? Nationality { get; set; }

    public DateOnly? DateOfBirth { get; set; }

    public string? UserId { get; set; }

    public string? Notes { get; set; }

    public IList<Booking> Bookings { get; private set; } = new List<Booking>();
}
