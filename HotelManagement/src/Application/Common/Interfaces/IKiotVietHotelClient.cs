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

public sealed record KiotVietRoomClassDto(
    int Id,
    int BranchId,
    string Code,
    string Name,
    decimal PricePerNight,
    int Version,
    int TotalAvailableRoom);

public sealed record KiotVietRoomClassesResult(
    bool IsSuccess,
    string Message,
    IReadOnlyList<KiotVietRoomClassDto> RoomClasses);

public sealed record KiotVietCreateOrderRoomClassItem(
    int Id,
    int Quantity,
    string Price,
    string Note,
    int Version);

public sealed record KiotVietCreateOrderRequest(
    string Phone,
    string CustomerName,
    string? Email,
    string CheckInTime,
    string CheckOutTime,
    int CounterType,
    int BranchId,
    int AdultQuantity,
    int ChildQuantity,
    string Note,
    IReadOnlyList<KiotVietCreateOrderRoomClassItem> RoomClasses);

public sealed record KiotVietCreateOrderResult(
    bool IsSuccess,
    int StatusCode,
    string Message,
    string? OrderUuid,
    string? OrderCode);

public interface IKiotVietHotelClient
{
    Task<KiotVietConnectionTestResult> TestConnectionAsync(
        string baseUrl,
        string publicApiKey,
        CancellationToken cancellationToken);

    Task<KiotVietRoomClassesResult> GetRoomClassesAsync(
        string baseUrl,
        string publicApiKey,
        DateOnly startDate,
        DateOnly endDate,
        CancellationToken cancellationToken);

    Task<KiotVietCreateOrderResult> CreateOrderAsync(
        string baseUrl,
        string publicApiKey,
        KiotVietCreateOrderRequest request,
        CancellationToken cancellationToken);
}
