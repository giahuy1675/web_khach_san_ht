using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore.Infrastructure;

namespace HotelManagement.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DatabaseFacade Database { get; }

    DbSet<TodoList> TodoLists { get; }

    DbSet<TodoItem> TodoItems { get; }

    DbSet<RoomType> RoomTypes { get; }

    DbSet<Room> Rooms { get; }

    DbSet<RoomImage> RoomImages { get; }

    DbSet<CloudinaryImage> CloudinaryImages { get; }

    DbSet<Amenity> Amenities { get; }

    DbSet<AmenityGroup> AmenityGroups { get; }

    DbSet<RoomTypeAmenityGroup> RoomTypeAmenityGroups { get; }

    DbSet<Guest> Guests { get; }

    DbSet<DiscountCode> DiscountCodes { get; }

    DbSet<Booking> Bookings { get; }

    DbSet<BookingRoom> BookingRooms { get; }

    DbSet<AnnualRatePlan> AnnualRatePlans { get; }

    DbSet<RoomRateSeason> RoomRateSeasons { get; }

    DbSet<SeasonDateRange> SeasonDateRanges { get; }

    DbSet<SeasonRoomTypeRate> SeasonRoomTypeRates { get; }

    DbSet<BookingRoomNightlyRate> BookingRoomNightlyRates { get; }

    DbSet<Payment> Payments { get; }

    DbSet<KiotVietIntegrationConfig> KiotVietIntegrationConfigs { get; }

    DbSet<KiotVietRoomClassMapping> KiotVietRoomClassMappings { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken);
}
