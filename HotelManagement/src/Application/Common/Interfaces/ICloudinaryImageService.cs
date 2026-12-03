using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.Common.Interfaces;

public sealed record CloudinaryImageUploadResult(string PublicId, string SecureUrl);

public interface ICloudinaryImageService
{
    Task<CloudinaryImageUploadResult> UploadAsync(
        Stream image,
        string fileName,
        string contentType,
        ImageOwnerType ownerType,
        int? ownerId,
        CancellationToken cancellationToken);

    Task DeleteAsync(string publicId, CancellationToken cancellationToken);
}
