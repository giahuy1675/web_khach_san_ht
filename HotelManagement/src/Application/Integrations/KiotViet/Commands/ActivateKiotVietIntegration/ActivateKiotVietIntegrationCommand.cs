using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Integrations.KiotViet.Models;

namespace HotelManagement.Application.Integrations.KiotViet.Commands.ActivateKiotVietIntegration;

public sealed record ActivateKiotVietIntegrationCommand(int Id) : IRequest<KiotVietIntegrationDto>;

public sealed class ActivateKiotVietIntegrationCommandHandler
    : IRequestHandler<ActivateKiotVietIntegrationCommand, KiotVietIntegrationDto>
{
    private readonly IApplicationDbContext _context;

    public ActivateKiotVietIntegrationCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<KiotVietIntegrationDto> Handle(
        ActivateKiotVietIntegrationCommand request,
        CancellationToken cancellationToken)
    {
        var entity = await _context.KiotVietIntegrationConfigs
            .FirstOrDefaultAsync(x => x.Id == request.Id, cancellationToken);

        Guard.Against.NotFound(request.Id, entity);

        await KiotVietConfigHelper.DeactivateOthersAsync(_context, entity.Id, cancellationToken);
        entity.IsActive = true;

        await _context.SaveChangesAsync(cancellationToken);

        return KiotVietIntegrationDto.FromEntity(entity);
    }
}
