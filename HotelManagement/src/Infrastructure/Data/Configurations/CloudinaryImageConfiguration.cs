using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class CloudinaryImageConfiguration : IEntityTypeConfiguration<CloudinaryImage>
{
    public void Configure(EntityTypeBuilder<CloudinaryImage> builder)
    {
        builder.Property(image => image.PublicId)
            .HasMaxLength(500)
            .IsRequired();

        builder.HasIndex(image => image.PublicId)
            .IsUnique();

        builder.Property(image => image.SecureUrl)
            .HasMaxLength(1000)
            .IsRequired();

        builder.Property(image => image.AltText)
            .HasMaxLength(300);

        builder.HasIndex(image => new { image.OwnerType, image.OwnerId, image.DisplayOrder });
    }
}
