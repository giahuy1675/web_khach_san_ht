using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class RoomRateSeasonConfiguration : IEntityTypeConfiguration<RoomRateSeason>
{
    public void Configure(EntityTypeBuilder<RoomRateSeason> builder)
    {
        builder.Property(season => season.Name)
            .HasMaxLength(100)
            .IsRequired();

        builder.HasMany(season => season.DateRanges)
            .WithOne(range => range.RoomRateSeason)
            .HasForeignKey(range => range.RoomRateSeasonId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(season => season.RoomTypeRates)
            .WithOne(rate => rate.RoomRateSeason)
            .HasForeignKey(rate => rate.RoomRateSeasonId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
