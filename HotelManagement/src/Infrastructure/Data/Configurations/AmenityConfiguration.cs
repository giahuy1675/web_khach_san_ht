using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class AmenityConfiguration : IEntityTypeConfiguration<Amenity>
{
    public void Configure(EntityTypeBuilder<Amenity> builder)
    {
        builder.Property(a => a.Name)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(a => a.IconName)
            .HasMaxLength(50);

        builder.HasOne(a => a.AmenityGroup)
            .WithMany(group => group.Amenities)
            .HasForeignKey(a => a.AmenityGroupId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
