using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;

namespace HotelManagement.Application.Amenities.Queries.GetAmenities;

[Authorize(Roles = Roles.Administrator)]
public sealed record GetAmenitiesQuery : IRequest<IReadOnlyList<AmenityDto>>;

public sealed class GetAmenitiesQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetAmenitiesQuery, IReadOnlyList<AmenityDto>>
{
    public async Task<IReadOnlyList<AmenityDto>> Handle(
        GetAmenitiesQuery request,
        CancellationToken cancellationToken)
    {
        return await context.Amenities
            .AsNoTracking()
            .OrderBy(amenity => amenity.AmenityGroup.Name)
            .ThenBy(amenity => amenity.Name)
            .Select(amenity => new AmenityDto(
                amenity.Id,
                amenity.AmenityGroup.Name,
                amenity.Name,
                amenity.IconName))
            .ToListAsync(cancellationToken);
    }
}
