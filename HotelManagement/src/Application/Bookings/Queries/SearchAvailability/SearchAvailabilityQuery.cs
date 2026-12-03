using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Domain.Entities;
using FluentValidation.Results;

namespace HotelManagement.Application.Bookings.Queries.SearchAvailability;

public sealed record SearchAvailabilityQuery(
    DateOnly CheckInDate,
    DateOnly CheckOutDate,
    int Adults,
    int Children,
    bool PetsIncluded) : IRequest<IReadOnlyList<RoomAvailabilityDto>>;

public sealed class SearchAvailabilityQueryHandler(IApplicationDbContext context)
    : IRequestHandler<SearchAvailabilityQuery, IReadOnlyList<RoomAvailabilityDto>>
{
    public async Task<IReadOnlyList<RoomAvailabilityDto>> Handle(
        SearchAvailabilityQuery request,
        CancellationToken cancellationToken)
    {
        var roomTypes = await context.RoomTypes
            .AsNoTracking()
            .Where(roomType => roomType.IsActive
                && roomType.MaxAdults >= request.Adults
                && roomType.MaxChildren >= request.Children
                && roomType.MaxOccupancy >= request.Adults + request.Children
                && (!request.PetsIncluded || roomType.AllowsPets))
            .OrderBy(roomType => roomType.BasePricePerNight)
            .ToListAsync(cancellationToken);

        var availableCounts = await RoomAvailabilityCalculator.GetAvailableCountsAsync(
            context,
            roomTypes.Select(roomType => roomType.Id).ToArray(),
            request.CheckInDate,
            request.CheckOutDate,
            cancellationToken);
        var publishedPlans = await SeasonalRoomPricing.LoadPublishedPlansAsync(
            context,
            request.CheckInDate,
            request.CheckOutDate,
            cancellationToken);

        return roomTypes
            .Where(roomType => availableCounts.GetValueOrDefault(roomType.Id) > 0)
            .Select(roomType =>
            {
                var quote = SeasonalRoomPricing.Calculate(
                    roomType,
                    publishedPlans,
                    request.CheckInDate,
                    request.CheckOutDate);
                return new RoomAvailabilityDto(
                    roomType.Id,
                    roomType.Id.ToString(),
                    roomType.Name,
                    roomType.Description,
                    quote.AveragePricePerNight,
                    roomType.AreaSqm,
                    roomType.BedType,
                    roomType.ViewType,
                    roomType.MaxAdults,
                    roomType.MaxChildren,
                    roomType.MaxOccupancy,
                    roomType.AllowsPets,
                    availableCounts.GetValueOrDefault(roomType.Id),
                    quote.Nights,
                    quote.TotalPrice,
                    quote.PriceBreakdown);
            })
            .OrderBy(roomType => roomType.TotalPrice)
            .ToList();
    }
}

public sealed class SearchAvailabilityQueryValidator : AbstractValidator<SearchAvailabilityQuery>
{
    public SearchAvailabilityQueryValidator()
    {
        RuleFor(query => query.CheckInDate)
            .Must(date => date >= DateOnly.FromDateTime(DateTime.Today))
            .WithMessage("Check-in date cannot be in the past.");

        RuleFor(query => query.CheckOutDate)
            .Must((query, date) => date > query.CheckInDate)
            .WithMessage("Check-out date must be after check-in date.");

        RuleFor(query => query.Adults)
            .GreaterThan(0);

        RuleFor(query => query.Children)
            .GreaterThanOrEqualTo(0);
    }
}
