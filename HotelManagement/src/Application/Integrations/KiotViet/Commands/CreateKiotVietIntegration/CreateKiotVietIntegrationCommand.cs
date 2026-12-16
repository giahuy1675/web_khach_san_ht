using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Integrations.KiotViet.Models;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Integrations.KiotViet.Commands.CreateKiotVietIntegration;

public sealed record CreateKiotVietIntegrationCommand(
    string ConnectionName,
    string Retailer,
    string? ClientId,
    string PublicApiKey,
    string? BaseUrl,
    bool IsActive) : IRequest<KiotVietIntegrationDto>;

public sealed class CreateKiotVietIntegrationCommandValidator : AbstractValidator<CreateKiotVietIntegrationCommand>
{
    public CreateKiotVietIntegrationCommandValidator()
    {
        RuleFor(x => x.ConnectionName)
            .NotEmpty().WithMessage("Vui lòng nhập tên kết nối.")
            .MaximumLength(150);

        RuleFor(x => x.Retailer)
            .NotEmpty().WithMessage("Vui lòng nhập tên gian hàng.")
            .MaximumLength(150);

        RuleFor(x => x.PublicApiKey)
            .NotEmpty().WithMessage("Vui lòng nhập mã bảo mật (PublicApiKey).")
            .MaximumLength(500);

        RuleFor(x => x.ClientId)
            .MaximumLength(150);

        RuleFor(x => x.BaseUrl)
            .MaximumLength(300)
            .Must(url => string.IsNullOrWhiteSpace(url) || Uri.TryCreate(url.Trim(), UriKind.Absolute, out _))
            .WithMessage("Base URL không hợp lệ.");
    }
}

public sealed class CreateKiotVietIntegrationCommandHandler
    : IRequestHandler<CreateKiotVietIntegrationCommand, KiotVietIntegrationDto>
{
    private readonly IApplicationDbContext _context;

    public CreateKiotVietIntegrationCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<KiotVietIntegrationDto> Handle(
        CreateKiotVietIntegrationCommand request,
        CancellationToken cancellationToken)
    {
        if (request.IsActive)
        {
            await KiotVietConfigHelper.DeactivateOthersAsync(_context, null, cancellationToken);
        }

        var entity = new KiotVietIntegrationConfig
        {
            ConnectionName = request.ConnectionName.Trim(),
            Retailer = KiotVietConfigHelper.NormalizeRetailer(request.Retailer),
            ClientId = string.IsNullOrWhiteSpace(request.ClientId) ? null : request.ClientId.Trim(),
            PublicApiKey = request.PublicApiKey.Trim(),
            BaseUrl = KiotVietConfigHelper.NormalizeBaseUrl(request.BaseUrl),
            IsActive = request.IsActive
        };

        _context.KiotVietIntegrationConfigs.Add(entity);
        await _context.SaveChangesAsync(cancellationToken);

        return KiotVietIntegrationDto.FromEntity(entity);
    }
}
