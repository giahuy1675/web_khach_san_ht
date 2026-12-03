using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace HotelManagement.Application.CloudinaryImages.Commands;

[Authorize(Roles = Roles.Administrator)]
public sealed record UploadCloudinaryImageCommand(
    ImageOwnerType OwnerType,
    int? OwnerId,
    Stream Image,
    string FileName,
    string ContentType,
    string? AltText) : IRequest<CloudinaryImageDto>;

public sealed class UploadCloudinaryImageCommandHandler(
    IApplicationDbContext context,
    ICloudinaryImageService cloudinary) : IRequestHandler<UploadCloudinaryImageCommand, CloudinaryImageDto>
{
    public async Task<CloudinaryImageDto> Handle(
        UploadCloudinaryImageCommand request,
        CancellationToken cancellationToken)
    {
        var ownerExists = request.OwnerType switch
        {
            ImageOwnerType.HotelGallery => request.OwnerId is null,
            ImageOwnerType.RoomType when request.OwnerId is > 0 =>
                await context.RoomTypes.AnyAsync(
                    roomType => roomType.Id == request.OwnerId,
                    cancellationToken),
            ImageOwnerType.Room when request.OwnerId is > 0 =>
                await context.Rooms.AnyAsync(
                    room => room.Id == request.OwnerId,
                    cancellationToken),
            _ => false
        };

        if (!ownerExists)
        {
            throw new NotFoundException(
                request.OwnerType.ToString(),
                request.OwnerId?.ToString() ?? "invalid");
        }

        var upload = await cloudinary.UploadAsync(
            request.Image,
            request.FileName,
            request.ContentType,
            request.OwnerType,
            request.OwnerId,
            cancellationToken);

        var maxOrder = await context.CloudinaryImages
            .Where(existing =>
                existing.OwnerType == request.OwnerType
                && existing.OwnerId == request.OwnerId)
            .Select(existing => (int?)existing.DisplayOrder)
            .MaxAsync(cancellationToken);

        var image = new CloudinaryImage
        {
            OwnerType = request.OwnerType,
            OwnerId = request.OwnerId,
            PublicId = upload.PublicId,
            SecureUrl = upload.SecureUrl,
            AltText = request.AltText?.Trim(),
            DisplayOrder = (maxOrder ?? -1) + 1
        };

        context.CloudinaryImages.Add(image);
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
