using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.CloudinaryImages.Queries;

[Authorize(Roles = Roles.Administrator)]
public sealed record GetManagedImagesQuery(ImageOwnerType OwnerType, int? OwnerId)
    : IRequest<IReadOnlyList<CloudinaryImageDto>>;

public sealed class GetManagedImagesQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetManagedImagesQuery, IReadOnlyList<CloudinaryImageDto>>
{
    public async Task<IReadOnlyList<CloudinaryImageDto>> Handle(
        GetManagedImagesQuery request,
        CancellationToken cancellationToken)
    {
        return await context.CloudinaryImages
            .AsNoTracking()
            .Where(image => image.OwnerType == request.OwnerType && image.OwnerId == request.OwnerId)
            .OrderBy(image => image.DisplayOrder)
            .ThenBy(image => image.Id)
            .Select(image => new CloudinaryImageDto(
                image.Id,
                image.OwnerType,
                image.OwnerId,
                image.PublicId,
                image.SecureUrl,
                image.AltText,
                image.DisplayOrder))
            .ToListAsync(cancellationToken);
    }
}
