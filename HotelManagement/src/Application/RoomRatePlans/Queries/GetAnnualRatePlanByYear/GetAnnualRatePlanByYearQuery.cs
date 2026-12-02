using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.RoomRatePlans.Models;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.RoomRatePlans.Queries.GetAnnualRatePlanByYear;

[Authorize(Roles = Roles.Administrator)]
public sealed record GetAnnualRatePlanByYearQuery(int Year) : IRequest<AnnualRatePlanYearDto>;

public sealed class GetAnnualRatePlanByYearQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetAnnualRatePlanByYearQuery, AnnualRatePlanYearDto>
{
    public async Task<AnnualRatePlanYearDto> Handle(
        GetAnnualRatePlanByYearQuery request,
        CancellationToken cancellationToken)
    {
        var plans = await context.AnnualRatePlans
            .AsNoTracking()
            .Where(plan => plan.Year == request.Year
                && (plan.Status == AnnualRatePlanStatus.Published
                    || plan.Status == AnnualRatePlanStatus.Draft))
            .Include(plan => plan.Seasons)
                .ThenInclude(season => season.DateRanges)
            .Include(plan => plan.Seasons)
                .ThenInclude(season => season.RoomTypeRates)
            .ToListAsync(cancellationToken);

        var publishedPlan = plans
            .SingleOrDefault(plan => plan.Status == AnnualRatePlanStatus.Published);
        var draftPlan = plans
            .SingleOrDefault(plan => plan.Status == AnnualRatePlanStatus.Draft);

        return new AnnualRatePlanYearDto(
            request.Year,
            publishedPlan is null ? null : AnnualRatePlanDto.FromEntity(publishedPlan),
            draftPlan is null ? null : AnnualRatePlanDto.FromEntity(draftPlan));
    }
}
