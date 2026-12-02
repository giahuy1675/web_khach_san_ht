using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class SeasonRoomTypeRateConfiguration : IEntityTypeConfiguration<SeasonRoomTypeRate>
{
    public void Configure(EntityTypeBuilder<SeasonRoomTypeRate> builder)
    {
        builder.Property(rate => rate.PricePerNight)
            .HasPrecision(18, 2);

        builder.HasIndex(rate => new { rate.RoomRateSeasonId, rate.RoomTypeId })
            .IsUnique();

        builder.HasOne(rate => rate.RoomType)
            .WithMany()
            .HasForeignKey(rate => rate.RoomTypeId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
