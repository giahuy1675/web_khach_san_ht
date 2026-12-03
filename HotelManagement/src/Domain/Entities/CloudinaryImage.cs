using HotelManagement.Domain.Common;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Domain.Entities;

public class CloudinaryImage : BaseEntity
{
    public ImageOwnerType OwnerType { get; set; }

    public int? OwnerId { get; set; }

    public string PublicId { get; set; } = string.Empty;

    public string SecureUrl { get; set; } = string.Empty;

    public string? AltText { get; set; }

    public int DisplayOrder { get; set; }
}
