using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Integrations.KiotViet;

internal static class KiotVietConfigHelper
{
    public const string DefaultBaseUrl = "https://api-integration-hotel.kiotviet.vn";

    public static string NormalizeRetailer(string retailer)
    {
        var trimmed = retailer.Trim();
        if (trimmed.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
        {
            trimmed = trimmed["https://".Length..];
        }
        else if (trimmed.StartsWith("http://", StringComparison.OrdinalIgnoreCase))
        {
            trimmed = trimmed["http://".Length..];
        }

        trimmed = trimmed.TrimEnd('/');
        const string suffix = ".kiotviet.vn";
        if (trimmed.EndsWith(suffix, StringComparison.OrdinalIgnoreCase))
        {
            trimmed = trimmed[..^suffix.Length];
        }

        return trimmed.Trim();
    }

    public static string NormalizeBaseUrl(string? baseUrl)
    {
        if (string.IsNullOrWhiteSpace(baseUrl))
        {
            return DefaultBaseUrl;
        }

        return baseUrl.Trim().TrimEnd('/');
    }

    public static async Task DeactivateOthersAsync(
        IApplicationDbContext context,
        int? excludeId,
        CancellationToken cancellationToken)
    {
        var activeConfigs = await context.KiotVietIntegrationConfigs
            .Where(x => x.IsActive && (!excludeId.HasValue || x.Id != excludeId.Value))
            .ToListAsync(cancellationToken);

        foreach (var config in activeConfigs)
        {
            config.IsActive = false;
        }
    }

    public static void ApplyTestResult(
        KiotVietIntegrationConfig entity,
        KiotVietConnectionTestResult result,
        DateTimeOffset testedAt)
    {
        entity.LastTestedAt = testedAt;
        entity.LastTestSucceeded = result.IsSuccess;
        entity.LastTestMessage = result.Message;

        if (result.IsSuccess)
        {
            entity.RemoteRetailerId = result.RetailerId;
            entity.RemoteBranchSummary = result.Branches.Count == 0
                ? "Không có chi nhánh nào"
                : string.Join(", ", result.Branches.Select(b =>
                    string.IsNullOrWhiteSpace(b.LocationName)
                        ? b.Name
                        : $"{b.Name} ({b.LocationName})"));
        }
    }
}
