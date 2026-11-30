using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class RoomTypeConfiguration : IEntityTypeConfiguration<RoomType>
{
    public void Configure(EntityTypeBuilder<RoomType> builder)
    {
        builder.Property(rt => rt.Code)
            .HasMaxLength(64)
            .IsRequired();

        builder.HasIndex(rt => rt.Code)
            .IsUnique();

        builder.Property(rt => rt.Name)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(rt => rt.Description)
            .HasMaxLength(2000)
            .IsRequired();

        builder.Property(rt => rt.BedType)
            .HasMaxLength(150)
            .IsRequired();

        builder.Property(rt => rt.ViewType)
            .HasMaxLength(150)
            .IsRequired();

        builder.Property(rt => rt.BasePricePerNight)
            .HasPrecision(18, 2);
    }
}
