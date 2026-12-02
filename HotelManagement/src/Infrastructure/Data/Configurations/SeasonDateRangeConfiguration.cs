using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HotelManagement.Infrastructure.Data.Configurations;

public class SeasonDateRangeConfiguration : IEntityTypeConfiguration<SeasonDateRange>
{
    public void Configure(EntityTypeBuilder<SeasonDateRange> builder)
    {
        builder.HasIndex(range => new { range.RoomRateSeasonId, range.StartDate });
    }
}
