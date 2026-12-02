using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class AnnualRatePlanConfiguration : IEntityTypeConfiguration<AnnualRatePlan>
{
    public void Configure(EntityTypeBuilder<AnnualRatePlan> builder)
    {
        builder.Property(plan => plan.Status)
            .HasConversion<int>();

        builder.HasIndex(plan => new { plan.Year, plan.Version })
            .IsUnique();

        builder.HasIndex(plan => plan.Year, "IX_AnnualRatePlans_Year_Draft")
            .IsUnique()
            .HasFilter("\"Status\" = 0");

        builder.HasIndex(plan => plan.Year, "IX_AnnualRatePlans_Year_Published")
            .IsUnique()
            .HasFilter("\"Status\" = 1");

        builder.HasMany(plan => plan.Seasons)
            .WithOne(season => season.AnnualRatePlan)
            .HasForeignKey(season => season.AnnualRatePlanId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
