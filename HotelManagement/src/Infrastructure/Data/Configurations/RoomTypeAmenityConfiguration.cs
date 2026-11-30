using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class RoomTypeAmenityConfiguration : IEntityTypeConfiguration<RoomTypeAmenity>
{
    public void Configure(EntityTypeBuilder<RoomTypeAmenity> builder)
    {
        builder.HasKey(rta => new { rta.RoomTypeId, rta.AmenityId });

        builder.HasOne(rta => rta.RoomType)
            .WithMany(rt => rt.Amenities)
            .HasForeignKey(rta => rta.RoomTypeId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(rta => rta.Amenity)
            .WithMany(a => a.RoomTypes)
            .HasForeignKey(rta => rta.AmenityId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
