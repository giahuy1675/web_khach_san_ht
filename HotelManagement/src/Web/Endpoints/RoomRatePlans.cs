using HotelManagement.Application.RoomRatePlans.Commands.PublishAnnualRatePlan;
using HotelManagement.Application.RoomRatePlans.Commands.SaveAnnualRatePlanDraft;
using HotelManagement.Application.RoomRatePlans.Models;
using HotelManagement.Application.RoomRatePlans.Queries.GetAnnualRatePlanByYear;
using HotelManagement.Application.RoomRatePlans.Queries.GetAnnualRatePlans;
using Microsoft.AspNetCore.Http.HttpResults;

namespace HotelManagement.Web.Endpoints;

public sealed class RoomRatePlans : IEndpointGroup
{
    public static void Map(RouteGroupBuilder groupBuilder)
    {
        groupBuilder.MapGet(GetAnnualRatePlans, "")
            .RequireAuthorization();

        groupBuilder.MapGet(GetAnnualRatePlanByYear, "{year:int}")
            .RequireAuthorization();

        groupBuilder.MapPut(SaveAnnualRatePlanDraft, "{year:int}/draft")
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status409Conflict)
            .RequireAuthorization();

        groupBuilder.MapPost(PublishAnnualRatePlan, "{year:int}/draft/publish")
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict)
            .RequireAuthorization();
    }

    [EndpointSummary("List annual room-rate plans")]
    [EndpointDescription("Returns the published and draft version numbers for each year that has a room-rate plan.")]
    public static async Task<Ok<IReadOnlyList<AnnualRatePlanSummaryDto>>> GetAnnualRatePlans(
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetAnnualRatePlansQuery(), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Get annual room-rate plans for a year")]
    [EndpointDescription("Returns the published plan and draft revision, if any, for the requested year.")]
    public static async Task<Ok<AnnualRatePlanYearDto>> GetAnnualRatePlanByYear(
        int year,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetAnnualRatePlanByYearQuery(year), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Save a draft annual room-rate plan")]
    [EndpointDescription("Creates or replaces the draft revision while leaving the published plan unchanged.")]
    public static async Task<Ok<AnnualRatePlanDto>> SaveAnnualRatePlanDraft(
        int year,
        SaveAnnualRatePlanDraftRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var seasons = request.Seasons?
            .Where(season => season is not null)
            .Select(season => new RoomRateSeasonInput(
                season.Name ?? string.Empty,
                season.DateRanges?
                    .Where(range => range is not null)
                    .Select(range => new SeasonDateRangeInput(range.StartDate, range.EndDate))
                    .ToList() ?? [],
                season.RoomTypeRates?
                    .Where(rate => rate is not null)
                    .Select(rate => new SeasonRoomTypeRateInput(rate.RoomTypeId, rate.PricePerNight))
                    .ToList() ?? []))
            .ToList() ?? [];

        var result = await sender.Send(
            new SaveAnnualRatePlanDraftCommand(year, seasons),
            cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Publish a draft annual room-rate plan")]
    [EndpointDescription("Validates full-year date coverage and active room-type rates before activating the draft.")]
    public static async Task<Ok<AnnualRatePlanDto>> PublishAnnualRatePlan(
        int year,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new PublishAnnualRatePlanCommand(year), cancellationToken);
        return TypedResults.Ok(result);
    }
}

/// <summary>Payload used to save an annual room-rate draft.</summary>
public sealed record SaveAnnualRatePlanDraftRequest
{
    public IReadOnlyList<RoomRateSeasonRequest>? Seasons { get; init; }
}

/// <summary>One custom season in a draft rate plan.</summary>
public sealed record RoomRateSeasonRequest
{
    public string? Name { get; init; }

    public IReadOnlyList<SeasonDateRangeRequest>? DateRanges { get; init; }

    public IReadOnlyList<SeasonRoomTypeRateRequest>? RoomTypeRates { get; init; }
}

/// <summary>A date range assigned to one season.</summary>
public sealed record SeasonDateRangeRequest
{
    public DateOnly StartDate { get; init; }

    public DateOnly EndDate { get; init; }
}

/// <summary>A nightly price assigned to one room type within a season.</summary>
public sealed record SeasonRoomTypeRateRequest
{
    public int RoomTypeId { get; init; }

    public decimal PricePerNight { get; init; }
}
