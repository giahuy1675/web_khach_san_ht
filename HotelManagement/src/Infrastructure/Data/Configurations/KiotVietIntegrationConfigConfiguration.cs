using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class KiotVietIntegrationConfigConfiguration : IEntityTypeConfiguration<KiotVietIntegrationConfig>
{
    public void Configure(EntityTypeBuilder<KiotVietIntegrationConfig> builder)
    {
        builder.Property(t => t.ConnectionName)
            .HasMaxLength(150)
            .IsRequired();

        builder.Property(t => t.Retailer)
            .HasMaxLength(150)
            .IsRequired();

        builder.Property(t => t.ClientId)
            .HasMaxLength(150);

        builder.Property(t => t.PublicApiKey)
            .HasMaxLength(500)
            .IsRequired();

        builder.Property(t => t.BaseUrl)
            .HasMaxLength(300)
            .IsRequired();

        builder.Property(t => t.LastTestMessage)
            .HasMaxLength(1000);

        builder.Property(t => t.RemoteBranchSummary)
            .HasMaxLength(1000);

        builder.HasIndex(t => t.IsActive);
    }
}
