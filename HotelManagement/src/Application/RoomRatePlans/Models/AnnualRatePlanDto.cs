using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.RoomRatePlans.Models;

/// <summary>One annual room-rate plan and its version state.</summary>
public sealed record AnnualRatePlanDto(
    int Id,
    int Year,
    int Version,
    AnnualRatePlanStatus Status,
    DateTimeOffset? PublishedAt,
    IReadOnlyList<RoomRateSeasonDto> Seasons)
{
    public static AnnualRatePlanDto FromEntity(AnnualRatePlan plan) => new(
        plan.Id,
        plan.Year,
        plan.Version,
        plan.Status,
        plan.PublishedAt,
        plan.Seasons
            .OrderBy(season => season.Name)
            .Select(RoomRateSeasonDto.FromEntity)
            .ToList());
}

/// <summary>A custom season with date ranges and room-type rates.</summary>
public sealed record RoomRateSeasonDto(
    int Id,
    string Name,
    IReadOnlyList<SeasonDateRangeDto> DateRanges,
    IReadOnlyList<SeasonRoomTypeRateDto> RoomTypeRates)
{
    public static RoomRateSeasonDto FromEntity(RoomRateSeason season) => new(
        season.Id,
        season.Name,
        season.DateRanges
            .OrderBy(range => range.StartDate)
            .Select(range => new SeasonDateRangeDto(range.StartDate, range.EndDate))
            .ToList(),
        season.RoomTypeRates
            .OrderBy(rate => rate.RoomTypeId)
            .Select(rate => new SeasonRoomTypeRateDto(rate.RoomTypeId, rate.PricePerNight))
            .ToList());
}

/// <summary>A date interval included in a room-rate season.</summary>
public sealed record SeasonDateRangeDto(DateOnly StartDate, DateOnly EndDate);

/// <summary>The nightly price for one room type during a season.</summary>
public sealed record SeasonRoomTypeRateDto(int RoomTypeId, decimal PricePerNight);

/// <summary>Summary of the active and editable rate-plan versions for one year.</summary>
public sealed record AnnualRatePlanYearDto(
    int Year,
    AnnualRatePlanDto? PublishedPlan,
    AnnualRatePlanDto? DraftPlan);

/// <summary>Summary of which rate-plan versions exist for a year.</summary>
public sealed record AnnualRatePlanSummaryDto(
    int Year,
    int? PublishedVersion,
    int? DraftVersion,
    DateTimeOffset LastModified);

/// <summary>One season's contribution to a stay price.</summary>
public sealed record PriceBreakdownDto(
    string SeasonName,
    int Nights,
    decimal PricePerNight,
    decimal TotalPrice);

/// <summary>The immutable per-night rate stored for a booked night.</summary>
public sealed record NightlyRateDto(
    DateOnly StayDate,
    string SeasonName,
    decimal PricePerNight);

/// <summary>Input data for one season in an annual-rate-plan draft.</summary>
public sealed record RoomRateSeasonInput(
    string Name,
    IReadOnlyList<SeasonDateRangeInput> DateRanges,
    IReadOnlyList<SeasonRoomTypeRateInput> RoomTypeRates);

/// <summary>Input dates for one season range.</summary>
public sealed record SeasonDateRangeInput(DateOnly StartDate, DateOnly EndDate);

/// <summary>Input nightly price for one room type in a season.</summary>
public sealed record SeasonRoomTypeRateInput(int RoomTypeId, decimal PricePerNight);
