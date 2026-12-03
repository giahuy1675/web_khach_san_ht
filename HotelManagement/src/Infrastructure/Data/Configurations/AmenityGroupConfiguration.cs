using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class AmenityGroupConfiguration : IEntityTypeConfiguration<AmenityGroup>
{
    public void Configure(EntityTypeBuilder<AmenityGroup> builder)
    {
        builder.Property(group => group.Name).HasMaxLength(120).IsRequired();
        builder.Property(group => group.IconName).HasMaxLength(50);
        builder.HasIndex(group => group.Name);
    }
}
