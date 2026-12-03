using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Amenities.Queries.GetAmenityById;

[Authorize(Roles = Roles.Administrator)]
public sealed record GetAmenityByIdQuery(int Id) : IRequest<AmenityDto>;

public sealed class GetAmenityByIdQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetAmenityByIdQuery, AmenityDto>
{
    public async Task<AmenityDto> Handle(
        GetAmenityByIdQuery request,
        CancellationToken cancellationToken)
    {
        var amenity = await context.Amenities
            .AsNoTracking()
            .Include(item => item.AmenityGroup)
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken);

        return amenity is null
            ? throw new NotFoundException(
                nameof(Amenity),
                $"Amenity with ID '{request.Id}' was not found.")
            : AmenityDto.FromEntity(amenity);
    }
}
