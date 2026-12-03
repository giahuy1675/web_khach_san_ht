using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class RoomTypeAmenityGroupConfiguration : IEntityTypeConfiguration<RoomTypeAmenityGroup>
{
    public void Configure(EntityTypeBuilder<RoomTypeAmenityGroup> builder)
    {
        builder.HasKey(link => new { link.RoomTypeId, link.AmenityGroupId });
        builder.HasIndex(link => link.AmenityGroupId).IsUnique();
        builder.HasOne(link => link.RoomType)
            .WithMany(roomType => roomType.AmenityGroups)
            .HasForeignKey(link => link.RoomTypeId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(link => link.AmenityGroup)
            .WithMany(group => group.RoomTypes)
            .HasForeignKey(link => link.AmenityGroupId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
