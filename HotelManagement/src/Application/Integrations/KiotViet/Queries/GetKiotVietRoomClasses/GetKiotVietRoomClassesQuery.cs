using HotelManagement.Application.Common.Interfaces;

namespace HotelManagement.Application.Integrations.KiotViet.Queries.GetKiotVietRoomClasses;

public sealed record KiotVietRoomMappingDto(
    int RoomTypeId,
    string RoomTypeName,
    int? KiotVietBranchId,
    int? KiotVietRoomClassId,
    string? KiotVietRoomClassName,
    int KiotVietRoomClassVersion);

public sealed record KiotVietRoomMappingOverviewDto(
    int IntegrationConfigId,
    bool IsRemoteSuccess,
    string Message,
    IReadOnlyList<KiotVietRoomClassDto> RemoteRoomClasses,
    IReadOnlyList<KiotVietRoomMappingDto> Mappings);

public sealed record GetKiotVietRoomClassesQuery(int IntegrationConfigId)
    : IRequest<KiotVietRoomMappingOverviewDto>;

public sealed class GetKiotVietRoomClassesQueryHandler
    : IRequestHandler<GetKiotVietRoomClassesQuery, KiotVietRoomMappingOverviewDto>
{
    private readonly IApplicationDbContext _context;
    private readonly IKiotVietHotelClient _kiotVietClient;
    private readonly TimeProvider _timeProvider;

    public GetKiotVietRoomClassesQueryHandler(
        IApplicationDbContext context,
        IKiotVietHotelClient kiotVietClient,
        TimeProvider timeProvider)
    {
        _context = context;
        _kiotVietClient = kiotVietClient;
        _timeProvider = timeProvider;
    }

    public async Task<KiotVietRoomMappingOverviewDto> Handle(
        GetKiotVietRoomClassesQuery request,
        CancellationToken cancellationToken)
    {
        var config = await _context.KiotVietIntegrationConfigs
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == request.IntegrationConfigId, cancellationToken);

        Guard.Against.NotFound(request.IntegrationConfigId, config);

        var today = DateOnly.FromDateTime(_timeProvider.GetUtcNow().UtcDateTime);
        var remoteResult = await _kiotVietClient.GetRoomClassesAsync(
            config.BaseUrl,
            config.PublicApiKey,
            today,
            today.AddDays(1),
            cancellationToken);

        var roomTypes = await _context.RoomTypes
            .AsNoTracking()
            .OrderBy(r => r.Id)
            .ToListAsync(cancellationToken);

        var savedMappings = await _context.KiotVietRoomClassMappings
            .AsNoTracking()
            .Where(m => m.KiotVietIntegrationConfigId == config.Id)
            .ToDictionaryAsync(m => m.RoomTypeId, cancellationToken);

        var mappingDtos = roomTypes
            .Select(rt =>
            {
                savedMappings.TryGetValue(rt.Id, out var mapping);
                return new KiotVietRoomMappingDto(
                    rt.Id,
                    rt.Name,
                    mapping?.KiotVietBranchId,
                    mapping?.KiotVietRoomClassId,
                    mapping?.KiotVietRoomClassName,
                    mapping?.KiotVietRoomClassVersion ?? 1);
            })
            .ToList();

        return new KiotVietRoomMappingOverviewDto(
            config.Id,
            remoteResult.IsSuccess,
            remoteResult.Message,
            remoteResult.RoomClasses,
            mappingDtos);
    }
}
