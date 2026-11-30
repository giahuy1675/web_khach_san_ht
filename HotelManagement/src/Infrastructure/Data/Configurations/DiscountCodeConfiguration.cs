using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class DiscountCodeConfiguration : IEntityTypeConfiguration<DiscountCode>
{
    public void Configure(EntityTypeBuilder<DiscountCode> builder)
    {
        builder.Property(dc => dc.Code)
            .HasMaxLength(50)
            .IsRequired();

        builder.HasIndex(dc => dc.Code)
            .IsUnique();

        builder.Property(dc => dc.Description)
            .HasMaxLength(500);

        builder.Property(dc => dc.DiscountValue)
            .HasPrecision(18, 2);

        builder.Property(dc => dc.MinOrderAmount)
            .HasPrecision(18, 2);
    }
}
