using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class RoomImageConfiguration : IEntityTypeConfiguration<RoomImage>
{
    public void Configure(EntityTypeBuilder<RoomImage> builder)
    {
        builder.Property(ri => ri.ImageUrl)
            .HasMaxLength(1000)
            .IsRequired();

        builder.Property(ri => ri.AltText)
            .HasMaxLength(300);

        builder.HasOne(ri => ri.RoomType)
            .WithMany(rt => rt.Images)
            .HasForeignKey(ri => ri.RoomTypeId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
