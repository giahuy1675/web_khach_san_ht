using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class BookingRoomNightlyRateConfiguration : IEntityTypeConfiguration<BookingRoomNightlyRate>
{
    public void Configure(EntityTypeBuilder<BookingRoomNightlyRate> builder)
    {
        builder.Property(rate => rate.SeasonName)
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(rate => rate.PricePerNight)
            .HasPrecision(18, 2);

        builder.HasIndex(rate => new { rate.BookingRoomId, rate.StayDate })
            .IsUnique();

        builder.HasOne(rate => rate.BookingRoom)
            .WithMany(room => room.NightlyRates)
            .HasForeignKey(rate => rate.BookingRoomId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
