using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<TodoList> TodoLists { get; }

    DbSet<TodoItem> TodoItems { get; }

    DbSet<RoomType> RoomTypes { get; }

    DbSet<Room> Rooms { get; }

    DbSet<RoomImage> RoomImages { get; }

    DbSet<Amenity> Amenities { get; }

    DbSet<RoomTypeAmenity> RoomTypeAmenities { get; }

    DbSet<Guest> Guests { get; }

    DbSet<DiscountCode> DiscountCodes { get; }

    DbSet<Booking> Bookings { get; }

    DbSet<BookingRoom> BookingRooms { get; }

    DbSet<Payment> Payments { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken);
}
