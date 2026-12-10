using FluentValidation.Results;
using HotelManagement.Application.RoomRatePlans.Models;

namespace HotelManagement.Application.RoomRatePlans;

public static class AnnualRatePlanScheduleValidator
{
    public static IReadOnlyList<ValidationFailure> ValidateDraft(
        int year,
        IReadOnlyList<RoomRateSeasonInput> seasons)
    {
        var failures = new List<ValidationFailure>();
        var dateRanges = new List<(string SeasonName, SeasonDateRangeInput Range)>();
        if (year < 1 || year > 9998)
        {
            failures.Add(new ValidationFailure(nameof(year), "Year must be between 1 and 9998."));
            return failures;
        }

        foreach (var season in seasons)
        {
            if (season.Name.Trim().Length > 100)
            {
                failures.Add(new ValidationFailure(nameof(seasons), "Season names cannot exceed 100 characters."));
            }

            if (season.RoomTypeRates
                .GroupBy(rate => rate.RoomTypeId)
                .Any(group => group.Count() > 1))
            {
                failures.Add(new ValidationFailure(
                    nameof(seasons),
                    $"Season '{season.Name}' contains duplicate prices for a room type."));
            }

            if (season.RoomTypeRates.Any(rate => rate.RoomTypeId <= 0 || rate.PricePerNight < 0))
            {
                failures.Add(new ValidationFailure(
                    nameof(seasons),
                    $"Season '{season.Name}' contains an invalid room-type price."));
            }

            foreach (var range in season.DateRanges)
            {
                if (range.StartDate > range.EndDate)
                {
                    failures.Add(new ValidationFailure(
                        nameof(seasons),
                        $"Date ranges for '{season.Name}' must start on or before they end."));
                    continue;
                }

                dateRanges.Add((season.Name, range));
            }
        }

        ValidateNoOverlappingRanges(dateRanges, failures);
        return failures;
    }

    private static void ValidateNoOverlappingRanges(
        IReadOnlyList<(string SeasonName, SeasonDateRangeInput Range)> ranges,
        ICollection<ValidationFailure> failures)
    {
        var orderedRanges = ranges
            .OrderBy(item => item.Range.StartDate)
            .ToList();

        for (var index = 1; index < orderedRanges.Count; index++)
        {
            var previous = orderedRanges[index - 1];
            var current = orderedRanges[index];
            if (current.Range.StartDate <= previous.Range.EndDate)
            {
                failures.Add(new ValidationFailure(
                    nameof(ranges),
                    $"Date ranges for '{current.SeasonName}' overlap with '{previous.SeasonName}'."));
                return;
            }
        }
    }

    public static IReadOnlyList<ValidationFailure> Validate(
        int year,
        IReadOnlyList<RoomRateSeasonInput> seasons,
        IReadOnlySet<int> activeRoomTypeIds)
    {
        var failures = new List<ValidationFailure>();
        if (year < 1 || year > 9998)
        {
            failures.Add(new ValidationFailure(nameof(year), "Year must be between 1 and 9998."));
            return failures;
        }

        if (seasons.Count == 0)
        {
            failures.Add(new ValidationFailure(nameof(seasons), "At least one season is required."));
            return failures;
        }

        var duplicateNames = seasons
            .Select(season => season.Name.Trim())
            .Where(name => name.Length > 0)
            .GroupBy(name => name, StringComparer.OrdinalIgnoreCase)
            .Where(group => group.Count() > 1)
            .Select(group => group.Key);

        foreach (var duplicateName in duplicateNames)
        {
            failures.Add(new ValidationFailure(
                nameof(seasons),
                $"Season name '{duplicateName}' is duplicated."));
        }

        var yearStart = new DateOnly(year, 1, 1);
        var yearEnd = new DateOnly(year, 12, 31);
        var dateRanges = new List<SeasonDateRangeInput>();

        foreach (var season in seasons)
        {
            var seasonName = season.Name.Trim();
            if (seasonName.Length == 0)
            {
                failures.Add(new ValidationFailure(nameof(seasons), "Season names are required."));
            }
            else if (seasonName.Length > 100)
            {
                failures.Add(new ValidationFailure(nameof(seasons), "Season names cannot exceed 100 characters."));
            }

            if (season.DateRanges.Count == 0)
            {
                failures.Add(new ValidationFailure(
                    nameof(seasons),
                    $"Season '{seasonName}' must include at least one date range."));
            }

            foreach (var range in season.DateRanges)
            {
                if (range.StartDate > range.EndDate
                    || range.StartDate < yearStart
                    || range.EndDate > yearEnd)
                {
                    failures.Add(new ValidationFailure(
                        nameof(seasons),
                        $"Date ranges for '{seasonName}' must be valid dates within {year}."));
                    continue;
                }

                dateRanges.Add(range);
            }

            var duplicateRoomTypeIds = season.RoomTypeRates
                .GroupBy(rate => rate.RoomTypeId)
                .Where(group => group.Count() > 1)
                .Select(group => group.Key);

            foreach (var roomTypeId in duplicateRoomTypeIds)
            {
                failures.Add(new ValidationFailure(
                    nameof(seasons),
                    $"Season '{seasonName}' contains duplicate prices for room type {roomTypeId}."));
            }

            foreach (var rate in season.RoomTypeRates)
            {
                if (rate.PricePerNight <= 0)
                {
                    failures.Add(new ValidationFailure(
                        nameof(seasons),
                        $"Season '{seasonName}' prices must be greater than zero."));
                }

            }

            var suppliedRoomTypeIds = season.RoomTypeRates
                .Select(rate => rate.RoomTypeId)
                .ToHashSet();
            foreach (var missingRoomTypeId in activeRoomTypeIds.Except(suppliedRoomTypeIds))
            {
                failures.Add(new ValidationFailure(
                    nameof(seasons),
                    $"Season '{seasonName}' is missing a price for active room type {missingRoomTypeId}."));
            }
        }

        ValidateYearCoverage(yearStart, yearEnd, dateRanges, failures);
        return failures;
    }

    private static void ValidateYearCoverage(
        DateOnly yearStart,
        DateOnly yearEnd,
        IReadOnlyList<SeasonDateRangeInput> ranges,
        ICollection<ValidationFailure> failures)
    {
        if (ranges.Count == 0)
        {
            failures.Add(new ValidationFailure(nameof(ranges), "Date ranges must cover the entire year."));
            return;
        }

        var orderedRanges = ranges.OrderBy(range => range.StartDate).ToList();
        if (orderedRanges[0].StartDate != yearStart)
        {
            failures.Add(new ValidationFailure(nameof(ranges), "The first date range must start on January 1."));
        }

        for (var index = 1; index < orderedRanges.Count; index++)
        {
            var previous = orderedRanges[index - 1];
            var current = orderedRanges[index];
            var expectedStart = previous.EndDate.AddDays(1);

            if (current.StartDate < expectedStart)
            {
                failures.Add(new ValidationFailure(nameof(ranges), "Date ranges cannot overlap."));
            }
            else if (current.StartDate > expectedStart)
            {
                failures.Add(new ValidationFailure(nameof(ranges), "Date ranges cannot leave gaps."));
            }
        }

        if (orderedRanges[^1].EndDate != yearEnd)
        {
            failures.Add(new ValidationFailure(nameof(ranges), "The last date range must end on December 31."));
        }
    }
}
