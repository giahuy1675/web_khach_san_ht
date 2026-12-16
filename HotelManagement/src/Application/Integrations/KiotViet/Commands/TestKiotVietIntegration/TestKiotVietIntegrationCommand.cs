using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Integrations.KiotViet.Models;

namespace HotelManagement.Application.Integrations.KiotViet.Commands.TestKiotVietIntegration;

public sealed record KiotVietTestResponse(
    KiotVietConnectionTestResult Result,
    KiotVietIntegrationDto? Config);

public sealed record TestKiotVietIntegrationCommand(int Id) : IRequest<KiotVietTestResponse>;

public sealed record TestKiotVietCredentialsCommand(
    string? BaseUrl,
    string PublicApiKey) : IRequest<KiotVietConnectionTestResult>;

public sealed class TestKiotVietIntegrationCommandHandler
    : IRequestHandler<TestKiotVietIntegrationCommand, KiotVietTestResponse>
{
    private readonly IApplicationDbContext _context;
    private readonly IKiotVietHotelClient _kiotVietClient;
    private readonly TimeProvider _timeProvider;

    public TestKiotVietIntegrationCommandHandler(
        IApplicationDbContext context,
        IKiotVietHotelClient kiotVietClient,
        TimeProvider timeProvider)
    {
        _context = context;
        _kiotVietClient = kiotVietClient;
        _timeProvider = timeProvider;
    }

    public async Task<KiotVietTestResponse> Handle(
        TestKiotVietIntegrationCommand request,
        CancellationToken cancellationToken)
    {
        var entity = await _context.KiotVietIntegrationConfigs
            .FirstOrDefaultAsync(x => x.Id == request.Id, cancellationToken);

        Guard.Against.NotFound(request.Id, entity);

        var result = await _kiotVietClient.TestConnectionAsync(
            entity.BaseUrl,
            entity.PublicApiKey,
            cancellationToken);

        KiotVietConfigHelper.ApplyTestResult(entity, result, _timeProvider.GetUtcNow());
        await _context.SaveChangesAsync(cancellationToken);

        return new KiotVietTestResponse(result, KiotVietIntegrationDto.FromEntity(entity));
    }
}

public sealed class TestKiotVietCredentialsCommandValidator : AbstractValidator<TestKiotVietCredentialsCommand>
{
    public TestKiotVietCredentialsCommandValidator()
    {
        RuleFor(x => x.PublicApiKey)
            .NotEmpty().WithMessage("Vui lòng nhập mã bảo mật (PublicApiKey) để kiểm tra.")
            .MaximumLength(500);

        RuleFor(x => x.BaseUrl)
            .MaximumLength(300)
            .Must(url => string.IsNullOrWhiteSpace(url) || Uri.TryCreate(url.Trim(), UriKind.Absolute, out _))
            .WithMessage("Base URL không hợp lệ.");
    }
}

public sealed class TestKiotVietCredentialsCommandHandler
    : IRequestHandler<TestKiotVietCredentialsCommand, KiotVietConnectionTestResult>
{
    private readonly IKiotVietHotelClient _kiotVietClient;

    public TestKiotVietCredentialsCommandHandler(IKiotVietHotelClient kiotVietClient)
    {
        _kiotVietClient = kiotVietClient;
    }

    public Task<KiotVietConnectionTestResult> Handle(
        TestKiotVietCredentialsCommand request,
        CancellationToken cancellationToken)
    {
        var baseUrl = KiotVietConfigHelper.NormalizeBaseUrl(request.BaseUrl);
        return _kiotVietClient.TestConnectionAsync(baseUrl, request.PublicApiKey.Trim(), cancellationToken);
    }
}
