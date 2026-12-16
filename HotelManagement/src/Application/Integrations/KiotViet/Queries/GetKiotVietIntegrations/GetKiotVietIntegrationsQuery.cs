using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Integrations.KiotViet.Models;

namespace HotelManagement.Application.Integrations.KiotViet.Queries.GetKiotVietIntegrations;

public sealed record GetKiotVietIntegrationsQuery : IRequest<IReadOnlyList<KiotVietIntegrationDto>>;

public sealed class GetKiotVietIntegrationsQueryHandler
    : IRequestHandler<GetKiotVietIntegrationsQuery, IReadOnlyList<KiotVietIntegrationDto>>
{
    private readonly IApplicationDbContext _context;

    public GetKiotVietIntegrationsQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<KiotVietIntegrationDto>> Handle(
        GetKiotVietIntegrationsQuery request,
        CancellationToken cancellationToken)
    {
        var items = await _context.KiotVietIntegrationConfigs
            .AsNoTracking()
            .OrderByDescending(x => x.IsActive)
            .ThenByDescending(x => x.LastModified)
            .ThenByDescending(x => x.Id)
            .ToListAsync(cancellationToken);

        return items.Select(KiotVietIntegrationDto.FromEntity).ToList();
    }
}
