using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace HotelManagement.Application.CloudinaryImages.Commands;

[Authorize(Roles = Roles.Administrator)]
public sealed record ReplaceCloudinaryImageCommand(
    int Id,
    Stream Image,
    string FileName,
    string ContentType) : IRequest<CloudinaryImageDto>;

public sealed class ReplaceCloudinaryImageCommandHandler(
    IApplicationDbContext context,
    ICloudinaryImageService cloudinary) : IRequestHandler<ReplaceCloudinaryImageCommand, CloudinaryImageDto>
{
    public async Task<CloudinaryImageDto> Handle(
        ReplaceCloudinaryImageCommand request,
        CancellationToken cancellationToken)
    {
        var image = await context.CloudinaryImages
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(CloudinaryImage), request.Id.ToString());

        var upload = await cloudinary.UploadAsync(
            request.Image,
            request.FileName,
            request.ContentType,
            image.OwnerType,
            image.OwnerId,
            cancellationToken);

        var previousPublicId = image.PublicId;
        image.PublicId = upload.PublicId;
        image.SecureUrl = upload.SecureUrl;
        await context.SaveChangesAsync(cancellationToken);

        await cloudinary.DeleteAsync(previousPublicId, cancellationToken);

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
