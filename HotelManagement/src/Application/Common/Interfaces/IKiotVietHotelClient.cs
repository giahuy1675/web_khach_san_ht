namespace HotelManagement.Application.Common.Interfaces;

public sealed record KiotVietBranchDto(
    int Id,
    string Name,
    int RetailerId,
    string? LocationName,
    bool IsActive);

public sealed record KiotVietConnectionTestResult(
    bool IsSuccess,
    int StatusCode,
    string Message,
    int? RetailerId,
    IReadOnlyList<KiotVietBranchDto> Branches);

public interface IKiotVietHotelClient
{
    Task<KiotVietConnectionTestResult> TestConnectionAsync(
        string baseUrl,
        string publicApiKey,
        CancellationToken cancellationToken);
}
