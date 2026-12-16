using HotelManagement.Application.Common.Interfaces;

namespace HotelManagement.Application.Integrations.KiotViet.Commands.DeleteKiotVietIntegration;

public sealed record DeleteKiotVietIntegrationCommand(int Id) : IRequest;

public sealed class DeleteKiotVietIntegrationCommandHandler : IRequestHandler<DeleteKiotVietIntegrationCommand>
{
    private readonly IApplicationDbContext _context;

    public DeleteKiotVietIntegrationCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task Handle(DeleteKiotVietIntegrationCommand request, CancellationToken cancellationToken)
    {
        var entity = await _context.KiotVietIntegrationConfigs
            .FirstOrDefaultAsync(x => x.Id == request.Id, cancellationToken);

        Guard.Against.NotFound(request.Id, entity);

        _context.KiotVietIntegrationConfigs.Remove(entity);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
