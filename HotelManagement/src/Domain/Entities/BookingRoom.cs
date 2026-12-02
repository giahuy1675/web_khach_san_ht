namespace HotelManagement.Domain.Entities;

public class BookingRoom : BaseEntity
{
    public int BookingId { get; set; }

    public Booking Booking { get; set; } = null!;

    public int RoomTypeId { get; set; }

    public RoomType RoomType { get; set; } = null!;

    public int? RoomId { get; set; }

    public Room? Room { get; set; }

    public decimal PricePerNight { get; set; }

    public int Nights { get; set; }

    public IList<BookingRoomNightlyRate> NightlyRates { get; private set; } = new List<BookingRoomNightlyRate>();
}
