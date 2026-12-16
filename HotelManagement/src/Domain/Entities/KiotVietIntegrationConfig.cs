using HotelManagement.Domain.Common;

namespace HotelManagement.Domain.Entities;

public class KiotVietIntegrationConfig : BaseAuditableEntity
{
    public string ConnectionName { get; set; } = string.Empty;

    public string Retailer { get; set; } = string.Empty;

    public string? ClientId { get; set; }

    public string PublicApiKey { get; set; } = string.Empty;

    public string BaseUrl { get; set; } = "https://api-integration-hotel.kiotviet.vn";

    public bool IsActive { get; set; }

    public DateTimeOffset? LastTestedAt { get; set; }

    public bool? LastTestSucceeded { get; set; }

    public string? LastTestMessage { get; set; }

    public int? RemoteRetailerId { get; set; }

    public string? RemoteBranchSummary { get; set; }
}
