using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class KiotVietRoomClassMappingConfiguration : IEntityTypeConfiguration<KiotVietRoomClassMapping>
{
    public void Configure(EntityTypeBuilder<KiotVietRoomClassMapping> builder)
    {
        builder.Property(x => x.KiotVietRoomClassName)
            .HasMaxLength(200)
            .IsRequired();

        builder.HasOne(x => x.KiotVietIntegrationConfig)
            .WithMany()
            .HasForeignKey(x => x.KiotVietIntegrationConfigId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.RoomType)
            .WithMany()
            .HasForeignKey(x => x.RoomTypeId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(x => new { x.KiotVietIntegrationConfigId, x.RoomTypeId })
            .IsUnique();
    }
}
