namespace HotelManagement.Domain.Entities;

public class BookingRoomNightlyRate : BaseEntity
{
    public int BookingRoomId { get; set; }

    public BookingRoom BookingRoom { get; set; } = null!;

    public DateOnly StayDate { get; set; }

    public string SeasonName { get; set; } = string.Empty;

    public decimal PricePerNight { get; set; }
}
