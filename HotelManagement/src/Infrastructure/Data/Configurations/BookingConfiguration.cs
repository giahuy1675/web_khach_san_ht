using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class BookingConfiguration : IEntityTypeConfiguration<Booking>
{
    public void Configure(EntityTypeBuilder<Booking> builder)
    {
        builder.Property(b => b.BookingCode)
            .HasMaxLength(40)
            .IsRequired();

        builder.HasIndex(b => b.BookingCode)
            .IsUnique();

        builder.Property(b => b.SubTotal)
            .HasPrecision(18, 2);

        builder.Property(b => b.DiscountAmount)
            .HasPrecision(18, 2);

        builder.Property(b => b.TotalAmount)
            .HasPrecision(18, 2);

        builder.Property(b => b.PaidAmount)
            .HasPrecision(18, 2);

        builder.Property(b => b.SpecialRequests)
            .HasMaxLength(1000);

        builder.Property(b => b.KiotVietOrderUuid)
            .HasMaxLength(100);

        builder.Property(b => b.KiotVietOrderCode)
            .HasMaxLength(100);

        builder.Property(b => b.KiotVietSyncError)
            .HasMaxLength(1000);

        builder.HasOne(b => b.Guest)
            .WithMany(g => g.Bookings)
            .HasForeignKey(b => b.GuestId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(b => b.DiscountCode)
            .WithMany(dc => dc.Bookings)
            .HasForeignKey(b => b.DiscountCodeId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
