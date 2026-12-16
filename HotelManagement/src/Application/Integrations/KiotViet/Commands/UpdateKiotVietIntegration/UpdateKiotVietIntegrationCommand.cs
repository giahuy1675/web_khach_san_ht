using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Integrations.KiotViet.Models;

namespace HotelManagement.Application.Integrations.KiotViet.Commands.UpdateKiotVietIntegration;

public sealed record UpdateKiotVietIntegrationCommand(
    int Id,
    string ConnectionName,
    string Retailer,
    string? ClientId,
    string? PublicApiKey,
    string? BaseUrl,
    bool IsActive) : IRequest<KiotVietIntegrationDto>;

public sealed class UpdateKiotVietIntegrationCommandValidator : AbstractValidator<UpdateKiotVietIntegrationCommand>
{
    public UpdateKiotVietIntegrationCommandValidator()
    {
        RuleFor(x => x.ConnectionName)
            .NotEmpty().WithMessage("Vui lòng nhập tên kết nối.")
            .MaximumLength(150);

        RuleFor(x => x.Retailer)
            .NotEmpty().WithMessage("Vui lòng nhập tên gian hàng.")
            .MaximumLength(150);

        RuleFor(x => x.PublicApiKey)
            .MaximumLength(500);

        RuleFor(x => x.ClientId)
            .MaximumLength(150);

        RuleFor(x => x.BaseUrl)
            .MaximumLength(300)
            .Must(url => string.IsNullOrWhiteSpace(url) || Uri.TryCreate(url.Trim(), UriKind.Absolute, out _))
            .WithMessage("Base URL không hợp lệ.");
    }
}

public sealed class UpdateKiotVietIntegrationCommandHandler
    : IRequestHandler<UpdateKiotVietIntegrationCommand, KiotVietIntegrationDto>
{
    private readonly IApplicationDbContext _context;

    public UpdateKiotVietIntegrationCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<KiotVietIntegrationDto> Handle(
        UpdateKiotVietIntegrationCommand request,
        CancellationToken cancellationToken)
    {
        var entity = await _context.KiotVietIntegrationConfigs
            .FirstOrDefaultAsync(x => x.Id == request.Id, cancellationToken);

        Guard.Against.NotFound(request.Id, entity);

        if (request.IsActive)
        {
            await KiotVietConfigHelper.DeactivateOthersAsync(_context, entity.Id, cancellationToken);
        }

        entity.ConnectionName = request.ConnectionName.Trim();
        entity.Retailer = KiotVietConfigHelper.NormalizeRetailer(request.Retailer);
        entity.ClientId = string.IsNullOrWhiteSpace(request.ClientId) ? null : request.ClientId.Trim();
        entity.BaseUrl = KiotVietConfigHelper.NormalizeBaseUrl(request.BaseUrl);
        entity.IsActive = request.IsActive;

        if (!string.IsNullOrWhiteSpace(request.PublicApiKey))
        {
            entity.PublicApiKey = request.PublicApiKey.Trim();
        }

        await _context.SaveChangesAsync(cancellationToken);

        return KiotVietIntegrationDto.FromEntity(entity);
    }
}
