using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.RoomRatePlans.Models;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.RoomRatePlans.Queries.GetAnnualRatePlans;

[Authorize(Roles = Roles.Administrator)]
public sealed record GetAnnualRatePlansQuery : IRequest<IReadOnlyList<AnnualRatePlanSummaryDto>>;

public sealed class GetAnnualRatePlansQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetAnnualRatePlansQuery, IReadOnlyList<AnnualRatePlanSummaryDto>>
{
    public async Task<IReadOnlyList<AnnualRatePlanSummaryDto>> Handle(
        GetAnnualRatePlansQuery request,
        CancellationToken cancellationToken)
    {
        var plans = await context.AnnualRatePlans
            .AsNoTracking()
            .Where(plan => plan.Status != AnnualRatePlanStatus.Archived)
            .Select(plan => new
            {
                plan.Year,
                plan.Version,
                plan.Status,
                plan.LastModified
            })
            .ToListAsync(cancellationToken);

        return plans
            .GroupBy(plan => plan.Year)
            .OrderBy(group => group.Key)
            .Select(group => new AnnualRatePlanSummaryDto(
                group.Key,
                group.Where(plan => plan.Status == AnnualRatePlanStatus.Published)
                    .Select(plan => (int?)plan.Version)
                    .SingleOrDefault(),
                group.Where(plan => plan.Status == AnnualRatePlanStatus.Draft)
                    .Select(plan => (int?)plan.Version)
                    .SingleOrDefault(),
                group.Max(plan => plan.LastModified)))
            .ToList();
    }
}
