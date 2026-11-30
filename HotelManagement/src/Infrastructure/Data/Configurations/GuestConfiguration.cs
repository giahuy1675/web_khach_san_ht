using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class GuestConfiguration : IEntityTypeConfiguration<Guest>
{
    public void Configure(EntityTypeBuilder<Guest> builder)
    {
        builder.Property(g => g.FullName)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(g => g.PhoneNumber)
            .HasMaxLength(30)
            .IsRequired();

        builder.HasIndex(g => g.PhoneNumber);

        builder.Property(g => g.Email)
            .HasMaxLength(256);

        builder.Property(g => g.IdentityNumber)
            .HasMaxLength(50);

        builder.Property(g => g.Nationality)
            .HasMaxLength(100);

        builder.Property(g => g.DateOfBirth)
            .HasColumnType("date");

        builder.Property(g => g.UserId)
            .HasMaxLength(450);

        builder.Property(g => g.Notes)
            .HasMaxLength(500);

        builder.HasIndex(g => g.UserId)
            .IsUnique();
    }
}
