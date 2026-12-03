using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;

namespace HotelManagement.Application.Amenities.Queries.GetAmenityGroups;

[Authorize(Roles = Roles.Administrator)]
public sealed record GetAmenityGroupsQuery : IRequest<IReadOnlyList<AmenityGroupDto>>;

public sealed class GetAmenityGroupsQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetAmenityGroupsQuery, IReadOnlyList<AmenityGroupDto>>
{
    public async Task<IReadOnlyList<AmenityGroupDto>> Handle(GetAmenityGroupsQuery request, CancellationToken cancellationToken)
    {
        var groups = await context.AmenityGroups.AsNoTracking()
            .Include(group => group.Amenities)
            .Include(group => group.RoomTypes)
            .OrderBy(group => group.Name)
            .ToListAsync(cancellationToken);
        return groups.Select(AmenityGroupDto.FromEntity).ToList();
    }
}
