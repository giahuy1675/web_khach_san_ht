using System.Data;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.RoomRatePlans.Models;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.RoomRatePlans.Commands.PublishAnnualRatePlan;

[Authorize(Roles = Roles.Administrator)]
public sealed record PublishAnnualRatePlanCommand(int Year) : IRequest<AnnualRatePlanDto>;

public sealed class PublishAnnualRatePlanCommandHandler(IApplicationDbContext context)
    : IRequestHandler<PublishAnnualRatePlanCommand, AnnualRatePlanDto>
{
    public async Task<AnnualRatePlanDto> Handle(
        PublishAnnualRatePlanCommand request,
        CancellationToken cancellationToken)
    {
        await using var transaction = await context.Database.BeginTransactionAsync(
            IsolationLevel.Serializable,
            cancellationToken);

        var draft = await context.AnnualRatePlans
            .Include(plan => plan.Seasons)
                .ThenInclude(season => season.DateRanges)
            .Include(plan => plan.Seasons)
                .ThenInclude(season => season.RoomTypeRates)
            .SingleOrDefaultAsync(
                plan => plan.Year == request.Year && plan.Status == AnnualRatePlanStatus.Draft,
                cancellationToken);

        if (draft is null)
        {
            throw new NotFoundException(
                nameof(AnnualRatePlan),
                $"No draft rate plan exists for {request.Year}.");
        }

        var activeRoomTypeIds = (await context.RoomTypes
                .AsNoTracking()
                .Where(roomType => roomType.IsActive)
                .Select(roomType => roomType.Id)
                .ToListAsync(cancellationToken))
            .ToHashSet();
        var draftInput = draft.Seasons
            .Select(season => new RoomRateSeasonInput(
                season.Name,
                season.DateRanges
                    .Select(range => new SeasonDateRangeInput(range.StartDate, range.EndDate))
                    .ToList(),
                season.RoomTypeRates
                    .Select(rate => new SeasonRoomTypeRateInput(rate.RoomTypeId, rate.PricePerNight))
                    .ToList()))
            .ToList();
        var failures = AnnualRatePlanScheduleValidator.Validate(
            draft.Year,
            draftInput,
            activeRoomTypeIds);
        if (failures.Count > 0)
        {
            throw new HotelManagement.Application.Common.Exceptions.ValidationException(failures);
        }

        var currentPublished = await context.AnnualRatePlans
            .SingleOrDefaultAsync(
                plan => plan.Year == request.Year && plan.Status == AnnualRatePlanStatus.Published,
                cancellationToken);

        if (currentPublished is not null)
        {
            currentPublished.Status = AnnualRatePlanStatus.Archived;
        }

        draft.Status = AnnualRatePlanStatus.Published;
        draft.PublishedAt = DateTimeOffset.UtcNow;

        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return AnnualRatePlanDto.FromEntity(draft);
    }
}

public sealed class PublishAnnualRatePlanCommandValidator : AbstractValidator<PublishAnnualRatePlanCommand>
{
    public PublishAnnualRatePlanCommandValidator()
    {
        RuleFor(command => command.Year)
            .InclusiveBetween(1, 9998);
    }
}
