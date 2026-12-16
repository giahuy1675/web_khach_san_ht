using System.Reflection;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Domain.Entities;
using HotelManagement.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace HotelManagement.Infrastructure.Data;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>, IApplicationDbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<TodoList> TodoLists => Set<TodoList>();

    public DbSet<TodoItem> TodoItems => Set<TodoItem>();

    public DbSet<RoomType> RoomTypes => Set<RoomType>();

    public DbSet<Room> Rooms => Set<Room>();

    public DbSet<RoomImage> RoomImages => Set<RoomImage>();

    public DbSet<CloudinaryImage> CloudinaryImages => Set<CloudinaryImage>();

    public DbSet<Amenity> Amenities => Set<Amenity>();

    public DbSet<AmenityGroup> AmenityGroups => Set<AmenityGroup>();

    public DbSet<RoomTypeAmenityGroup> RoomTypeAmenityGroups => Set<RoomTypeAmenityGroup>();

    public DbSet<Guest> Guests => Set<Guest>();

    public DbSet<DiscountCode> DiscountCodes => Set<DiscountCode>();

    public DbSet<Booking> Bookings => Set<Booking>();

    public DbSet<BookingRoom> BookingRooms => Set<BookingRoom>();

    public DbSet<AnnualRatePlan> AnnualRatePlans => Set<AnnualRatePlan>();

    public DbSet<RoomRateSeason> RoomRateSeasons => Set<RoomRateSeason>();

    public DbSet<SeasonDateRange> SeasonDateRanges => Set<SeasonDateRange>();

    public DbSet<SeasonRoomTypeRate> SeasonRoomTypeRates => Set<SeasonRoomTypeRate>();

    public DbSet<BookingRoomNightlyRate> BookingRoomNightlyRates => Set<BookingRoomNightlyRate>();

    public DbSet<Payment> Payments => Set<Payment>();

    public DbSet<KiotVietIntegrationConfig> KiotVietIntegrationConfigs => Set<KiotVietIntegrationConfig>();

    public DbSet<KiotVietRoomClassMapping> KiotVietRoomClassMappings => Set<KiotVietRoomClassMapping>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
    }
}
