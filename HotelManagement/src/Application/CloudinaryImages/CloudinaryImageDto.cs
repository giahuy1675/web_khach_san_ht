using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.CloudinaryImages;

public sealed record CloudinaryImageDto(
    int Id,
    ImageOwnerType OwnerType,
    int? OwnerId,
    string PublicId,
    string SecureUrl,
    string? AltText,
    int DisplayOrder);
