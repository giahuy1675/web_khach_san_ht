using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.RoomRatePlans.Models;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.Bookings;

internal sealed record SeasonalRoomPriceQuote(
    decimal TotalPrice,
    decimal AveragePricePerNight,
    int Nights,
    IReadOnlyList<PriceBreakdownDto> PriceBreakdown,
    IReadOnlyList<NightlyRateDto> NightlyRates);

internal static class SeasonalRoomPricing
{
    public static async Task<IReadOnlyDictionary<int, AnnualRatePlan>> LoadPublishedPlansAsync(
        IApplicationDbContext context,
        DateOnly checkInDate,
        DateOnly checkOutDate,
        CancellationToken cancellationToken)
    {
        var years = Enumerable.Range(
                checkInDate.Year,
                checkOutDate.Year - checkInDate.Year + 1)
            .Where(year => year <= 9998)
            .ToArray();

        if (years.Length == 0)
        {
            return new Dictionary<int, AnnualRatePlan>();
        }

        var plans = await context.AnnualRatePlans
            .AsNoTracking()
            .Where(plan => years.Contains(plan.Year)
                && plan.Status == AnnualRatePlanStatus.Published)
            .Include(plan => plan.Seasons)
                .ThenInclude(season => season.DateRanges)
            .Include(plan => plan.Seasons)
                .ThenInclude(season => season.RoomTypeRates)
            .ToListAsync(cancellationToken);

        return plans.ToDictionary(plan => plan.Year);
    }

    public static SeasonalRoomPriceQuote Calculate(
        RoomType roomType,
        IReadOnlyDictionary<int, AnnualRatePlan> publishedPlans,
        DateOnly checkInDate,
        DateOnly checkOutDate)
    {
        var nightlyRates = new List<NightlyRateDto>();
        for (var stayDate = checkInDate; stayDate < checkOutDate; stayDate = stayDate.AddDays(1))
        {
            if (!publishedPlans.TryGetValue(stayDate.Year, out var plan))
            {
                nightlyRates.Add(new NightlyRateDto(
                    stayDate,
                    "Giá cơ bản",
                    roomType.BasePricePerNight));
                continue;
            }

            var season = plan.Seasons.SingleOrDefault(item =>
                item.DateRanges.Any(range => range.StartDate <= stayDate && range.EndDate >= stayDate));
            if (season is null)
            {
                throw new BookingConflictException(
                    $"The published {stayDate.Year} rate plan does not cover {stayDate:yyyy-MM-dd}.");
            }

            var roomTypeRate = season.RoomTypeRates.SingleOrDefault(rate => rate.RoomTypeId == roomType.Id);
            if (roomTypeRate is null)
            {
                throw new BookingConflictException(
                    $"The published {stayDate.Year} rate plan has no price for room type '{roomType.Name}'.");
            }

            nightlyRates.Add(new NightlyRateDto(
                stayDate,
                season.Name,
                roomTypeRate.PricePerNight));
        }

        var totalPrice = nightlyRates.Sum(rate => rate.PricePerNight);
        var priceBreakdown = BuildPriceBreakdown(nightlyRates);

        return new SeasonalRoomPriceQuote(
            totalPrice,
            Math.Round(totalPrice / nightlyRates.Count, 2, MidpointRounding.AwayFromZero),
            nightlyRates.Count,
            priceBreakdown,
            nightlyRates);
    }

    public static IReadOnlyList<PriceBreakdownDto> BuildPriceBreakdown(
        IEnumerable<NightlyRateDto> nightlyRates)
    {
        return nightlyRates
            .GroupBy(rate => new { rate.SeasonName, rate.PricePerNight })
            .Select(group => new PriceBreakdownDto(
                group.Key.SeasonName,
                group.Count(),
                group.Key.PricePerNight,
                group.Sum(rate => rate.PricePerNight)))
            .ToList();
    }
}
