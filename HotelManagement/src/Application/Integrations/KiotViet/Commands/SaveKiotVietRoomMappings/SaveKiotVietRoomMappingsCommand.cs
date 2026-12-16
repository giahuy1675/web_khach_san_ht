using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Integrations.KiotViet.Queries.GetKiotVietRoomClasses;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Integrations.KiotViet.Commands.SaveKiotVietRoomMappings;

public sealed record SaveKiotVietRoomMappingItem(
    int RoomTypeId,
    int KiotVietBranchId,
    int KiotVietRoomClassId,
    string KiotVietRoomClassName,
    int KiotVietRoomClassVersion);

public sealed record SaveKiotVietRoomMappingsCommand(
    int IntegrationConfigId,
    IReadOnlyList<SaveKiotVietRoomMappingItem> Mappings) : IRequest<IReadOnlyList<KiotVietRoomMappingDto>>;

public sealed class SaveKiotVietRoomMappingsCommandHandler
    : IRequestHandler<SaveKiotVietRoomMappingsCommand, IReadOnlyList<KiotVietRoomMappingDto>>
{
    private readonly IApplicationDbContext _context;

    public SaveKiotVietRoomMappingsCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<KiotVietRoomMappingDto>> Handle(
        SaveKiotVietRoomMappingsCommand request,
        CancellationToken cancellationToken)
    {
        var config = await _context.KiotVietIntegrationConfigs
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == request.IntegrationConfigId, cancellationToken);

        Guard.Against.NotFound(request.IntegrationConfigId, config);

        var existing = await _context.KiotVietRoomClassMappings
            .Where(m => m.KiotVietIntegrationConfigId == request.IntegrationConfigId)
            .ToListAsync(cancellationToken);

        _context.KiotVietRoomClassMappings.RemoveRange(existing);

        foreach (var item in request.Mappings.Where(m => m.KiotVietRoomClassId > 0))
        {
            _context.KiotVietRoomClassMappings.Add(new KiotVietRoomClassMapping
            {
                KiotVietIntegrationConfigId = request.IntegrationConfigId,
                RoomTypeId = item.RoomTypeId,
                KiotVietBranchId = item.KiotVietBranchId,
                KiotVietRoomClassId = item.KiotVietRoomClassId,
                KiotVietRoomClassName = item.KiotVietRoomClassName.Trim(),
                KiotVietRoomClassVersion = item.KiotVietRoomClassVersion > 0 ? item.KiotVietRoomClassVersion : 1
            });
        }

        await _context.SaveChangesAsync(cancellationToken);

        var roomTypes = await _context.RoomTypes
            .AsNoTracking()
            .OrderBy(r => r.Id)
            .ToListAsync(cancellationToken);

        var saved = await _context.KiotVietRoomClassMappings
            .AsNoTracking()
            .Where(m => m.KiotVietIntegrationConfigId == request.IntegrationConfigId)
            .ToDictionaryAsync(m => m.RoomTypeId, cancellationToken);

        return roomTypes
            .Select(rt =>
            {
                saved.TryGetValue(rt.Id, out var mapping);
                return new KiotVietRoomMappingDto(
                    rt.Id,
                    rt.Name,
                    mapping?.KiotVietBranchId,
                    mapping?.KiotVietRoomClassId,
                    mapping?.KiotVietRoomClassName,
                    mapping?.KiotVietRoomClassVersion ?? 1);
            })
            .ToList();
    }
}
