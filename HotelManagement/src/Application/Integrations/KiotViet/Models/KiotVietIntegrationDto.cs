using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Integrations.KiotViet.Models;

public sealed record KiotVietIntegrationDto(
    int Id,
    string ConnectionName,
    string Retailer,
    string? ClientId,
    string PublicApiKeyMasked,
    string BaseUrl,
    bool IsActive,
    DateTimeOffset? LastTestedAt,
    bool? LastTestSucceeded,
    string? LastTestMessage,
    int? RemoteRetailerId,
    string? RemoteBranchSummary,
    DateTimeOffset LastModified)
{
    public static KiotVietIntegrationDto FromEntity(KiotVietIntegrationConfig entity)
    {
        return new KiotVietIntegrationDto(
            entity.Id,
            entity.ConnectionName,
            entity.Retailer,
            entity.ClientId,
            MaskKey(entity.PublicApiKey),
            entity.BaseUrl,
            entity.IsActive,
            entity.LastTestedAt,
            entity.LastTestSucceeded,
            entity.LastTestMessage,
            entity.RemoteRetailerId,
            entity.RemoteBranchSummary,
            entity.LastModified);
    }

    private static string MaskKey(string key)
    {
        if (string.IsNullOrWhiteSpace(key))
        {
            return string.Empty;
        }

        if (key.Length <= 8)
        {
            return new string('*', key.Length);
        }

        return $"{key[..4]}••••{key[^4..]}";
    }
}
