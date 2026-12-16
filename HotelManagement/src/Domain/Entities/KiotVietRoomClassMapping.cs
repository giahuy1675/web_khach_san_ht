using HotelManagement.Domain.Common;

namespace HotelManagement.Domain.Entities;

public class KiotVietRoomClassMapping : BaseAuditableEntity
{
    public int KiotVietIntegrationConfigId { get; set; }

    public KiotVietIntegrationConfig KiotVietIntegrationConfig { get; set; } = null!;

    public int RoomTypeId { get; set; }

    public RoomType RoomType { get; set; } = null!;

    public int KiotVietBranchId { get; set; }

    public int KiotVietRoomClassId { get; set; }

    public string KiotVietRoomClassName { get; set; } = string.Empty;

    public int KiotVietRoomClassVersion { get; set; } = 1;
}
