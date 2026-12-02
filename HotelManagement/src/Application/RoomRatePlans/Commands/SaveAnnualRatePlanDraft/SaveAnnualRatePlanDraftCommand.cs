using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.RoomRatePlans.Models;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.RoomRatePlans.Commands.SaveAnnualRatePlanDraft;

[Authorize(Roles = Roles.Administrator)]
public sealed record SaveAnnualRatePlanDraftCommand(
    int Year,
    IReadOnlyList<RoomRateSeasonInput> Seasons) : IRequest<AnnualRatePlanDto>;

public sealed class SaveAnnualRatePlanDraftCommandHandler(IApplicationDbContext context)
    : IRequestHandler<SaveAnnualRatePlanDraftCommand, AnnualRatePlanDto>
{
    public async Task<AnnualRatePlanDto> Handle(
        SaveAnnualRatePlanDraftCommand request,
        CancellationToken cancellationToken)
    {
        var failures = AnnualRatePlanScheduleValidator.ValidateDraft(
            request.Year,
            request.Seasons);
        if (failures.Count > 0)
        {
            throw new HotelManagement.Application.Common.Exceptions.ValidationException(failures);
        }

        var plan = await context.AnnualRatePlans
            .Include(item => item.Seasons)
                .ThenInclude(season => season.DateRanges)
            .Include(item => item.Seasons)
                .ThenInclude(season => season.RoomTypeRates)
            .SingleOrDefaultAsync(
                item => item.Year == request.Year && item.Status == AnnualRatePlanStatus.Draft,
                cancellationToken);

        if (plan is null)
        {
            var highestVersion = await context.AnnualRatePlans
                .Where(item => item.Year == request.Year)
                .Select(item => (int?)item.Version)
                .MaxAsync(cancellationToken) ?? 0;

            plan = new AnnualRatePlan
            {
                Year = request.Year,
                Version = highestVersion + 1,
                Status = AnnualRatePlanStatus.Draft
            };
            context.AnnualRatePlans.Add(plan);
        }
        else
        {
            context.RoomRateSeasons.RemoveRange(plan.Seasons);
            plan.Seasons.Clear();
        }

        foreach (var seasonInput in request.Seasons)
        {
            var season = new RoomRateSeason
            {
                Name = seasonInput.Name.Trim()
            };

            foreach (var range in seasonInput.DateRanges)
            {
                season.DateRanges.Add(new SeasonDateRange
                {
                    StartDate = range.StartDate,
                    EndDate = range.EndDate
                });
            }

            foreach (var rate in seasonInput.RoomTypeRates)
            {
                season.RoomTypeRates.Add(new SeasonRoomTypeRate
                {
                    RoomTypeId = rate.RoomTypeId,
                    PricePerNight = rate.PricePerNight
                });
            }

            plan.Seasons.Add(season);
        }

        await context.SaveChangesAsync(cancellationToken);
        return AnnualRatePlanDto.FromEntity(plan);
    }
}

public sealed class SaveAnnualRatePlanDraftCommandValidator : AbstractValidator<SaveAnnualRatePlanDraftCommand>
{
    public SaveAnnualRatePlanDraftCommandValidator()
    {
        RuleFor(command => command.Year)
            .InclusiveBetween(1, 9998);
        RuleFor(command => command.Seasons)
            .NotNull();
    }
}
