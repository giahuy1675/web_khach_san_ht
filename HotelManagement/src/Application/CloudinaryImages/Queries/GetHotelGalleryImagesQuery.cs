using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.CloudinaryImages.Queries;

public sealed record GetHotelGalleryImagesQuery : IRequest<IReadOnlyList<CloudinaryImageDto>>;

public sealed class GetHotelGalleryImagesQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetHotelGalleryImagesQuery, IReadOnlyList<CloudinaryImageDto>>
{
    public async Task<IReadOnlyList<CloudinaryImageDto>> Handle(
        GetHotelGalleryImagesQuery request,
        CancellationToken cancellationToken)
    {
        return await context.CloudinaryImages
            .AsNoTracking()
            .Where(image => image.OwnerType == ImageOwnerType.HotelGallery)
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
