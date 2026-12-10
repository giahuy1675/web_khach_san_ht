using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace HotelManagement.Application.CloudinaryImages.Commands;

[Authorize(Roles = Roles.Administrator)]
public sealed record SetPrimaryCloudinaryImageCommand(int Id) : IRequest<CloudinaryImageDto>;

public sealed class SetPrimaryCloudinaryImageCommandHandler(IApplicationDbContext context)
    : IRequestHandler<SetPrimaryCloudinaryImageCommand, CloudinaryImageDto>
{
    public async Task<CloudinaryImageDto> Handle(
        SetPrimaryCloudinaryImageCommand request,
        CancellationToken cancellationToken)
    {
        var image = await context.CloudinaryImages
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(CloudinaryImage), request.Id.ToString());

        var ownerImages = await context.CloudinaryImages
            .Where(item => item.OwnerType == image.OwnerType && item.OwnerId == image.OwnerId)
            .OrderBy(item => item.DisplayOrder)
            .ThenBy(item => item.Id)
            .ToListAsync(cancellationToken);

        ownerImages.Remove(image);
        ownerImages.Insert(0, image);

        for (var index = 0; index < ownerImages.Count; index++)
        {
            ownerImages[index].DisplayOrder = index;
        }

        await context.SaveChangesAsync(cancellationToken);

        return new CloudinaryImageDto(
            image.Id,
            image.OwnerType,
            image.OwnerId,
            image.PublicId,
            image.SecureUrl,
            image.AltText,
            image.DisplayOrder);
    }
}
