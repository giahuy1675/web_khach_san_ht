using System.Globalization;
using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Common.Interfaces;
using Microsoft.Extensions.Logging;

namespace HotelManagement.Application.Integrations.KiotViet;

public sealed class KiotVietBookingSyncService : IKiotVietBookingSyncService
{
    private readonly IApplicationDbContext _context;
    private readonly IKiotVietHotelClient _kiotVietClient;
    private readonly TimeProvider _timeProvider;
    private readonly ILogger<KiotVietBookingSyncService> _logger;

    public KiotVietBookingSyncService(
        IApplicationDbContext context,
        IKiotVietHotelClient kiotVietClient,
        TimeProvider timeProvider,
        ILogger<KiotVietBookingSyncService> logger)
    {
        _context = context;
        _kiotVietClient = kiotVietClient;
        _timeProvider = timeProvider;
        _logger = logger;
    }

    public async Task<BookingDto?> SyncBookingCreatedAsync(int bookingId, CancellationToken cancellationToken)
    {
        var booking = await _context.Bookings
            .Include(b => b.Guest)
            .Include(b => b.BookingRooms)
                .ThenInclude(br => br.RoomType)
            .Include(b => b.BookingRooms)
                .ThenInclude(br => br.Room)
            .Include(b => b.BookingRooms)
                .ThenInclude(br => br.NightlyRates)
            .FirstOrDefaultAsync(b => b.Id == bookingId, cancellationToken);

        if (booking is null)
        {
            return null;
        }

        if (!string.IsNullOrWhiteSpace(booking.KiotVietOrderUuid))
        {
            return BookingDto.FromEntity(booking);
        }

        var activeConfig = await _context.KiotVietIntegrationConfigs
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.IsActive, cancellationToken);

        if (activeConfig is null)
        {
            booking.KiotVietSyncError = "Chưa có cấu hình KiotViet nào đang kích hoạt.";
            await _context.SaveChangesAsync(cancellationToken);
            return BookingDto.FromEntity(booking);
        }

        var roomTypeIds = booking.BookingRooms
            .Select(r => r.RoomTypeId)
            .Distinct()
            .ToList();

        var mappings = await _context.KiotVietRoomClassMappings
            .AsNoTracking()
            .Where(m => m.KiotVietIntegrationConfigId == activeConfig.Id && roomTypeIds.Contains(m.RoomTypeId))
            .ToListAsync(cancellationToken);

        var mappingByRoomTypeId = mappings.ToDictionary(m => m.RoomTypeId);

        var unmappedRoom = booking.BookingRooms.FirstOrDefault(r => !mappingByRoomTypeId.ContainsKey(r.RoomTypeId));
        if (unmappedRoom is not null)
        {
            booking.KiotVietSyncError = $"Chưa ánh xạ hạng phòng '{unmappedRoom.RoomType.Name}' với hạng phòng KiotViet.";
            await _context.SaveChangesAsync(cancellationToken);
            return BookingDto.FromEntity(booking);
        }

        var firstMapping = mappingByRoomTypeId[booking.BookingRooms[0].RoomTypeId];
        var roomClassItems = booking.BookingRooms
            .GroupBy(r => r.RoomTypeId)
            .Select(group =>
            {
                var mapping = mappingByRoomTypeId[group.Key];
                var unitPricePerNight = group.Average(r => r.PricePerNight);
                return new KiotVietCreateOrderRoomClassItem(
                    mapping.KiotVietRoomClassId,
                    group.Count(),
                    unitPricePerNight.ToString("0", CultureInfo.InvariantCulture),
                    booking.SpecialRequests ?? string.Empty,
                    mapping.KiotVietRoomClassVersion);
            })
            .ToList();

        var note = string.IsNullOrWhiteSpace(booking.SpecialRequests)
            ? $"Đặt phòng từ Website [{booking.BookingCode}]"
            : $"Đặt phòng từ Website [{booking.BookingCode}] - {booking.SpecialRequests}";

        var request = new KiotVietCreateOrderRequest(
            booking.Guest.PhoneNumber,
            booking.Guest.FullName,
            booking.Guest.Email,
            booking.CheckInDate.ToDateTime(new TimeOnly(14, 0)).ToString("yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture),
            booking.CheckOutDate.ToDateTime(new TimeOnly(12, 0)).ToString("yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture),
            2,
            firstMapping.KiotVietBranchId,
            booking.Adults,
            booking.Children,
            note,
            roomClassItems);

        try
        {
            var result = await _kiotVietClient.CreateOrderAsync(
                activeConfig.BaseUrl,
                activeConfig.PublicApiKey,
                request,
                cancellationToken);

            if (result.IsSuccess)
            {
                booking.KiotVietOrderUuid = result.OrderUuid ?? $"SYNCED-{booking.BookingCode}";
                booking.KiotVietOrderCode = result.OrderCode;
                booking.KiotVietSyncedAt = _timeProvider.GetUtcNow();
                booking.KiotVietSyncError = null;
            }
            else
            {
                booking.KiotVietSyncError = Truncate(result.Message, 1000);
                _logger.LogWarning(
                    "KiotViet booking sync failed for Booking {BookingCode}: {Message}",
                    booking.BookingCode,
                    result.Message);
            }
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            booking.KiotVietSyncError = Truncate($"Lỗi khi đồng bộ KiotViet: {ex.Message}", 1000);
            _logger.LogError(ex, "Unexpected error syncing Booking {BookingCode} to KiotViet.", booking.BookingCode);
        }

        await _context.SaveChangesAsync(cancellationToken);
        return BookingDto.FromEntity(booking);
    }

    private static string Truncate(string value, int maxLength)
    {
        return value.Length <= maxLength ? value : value[..maxLength];
    }
}
