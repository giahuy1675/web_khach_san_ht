using System.Data;
using FluentValidation.Results;
using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Bookings.Exceptions;
using HotelManagement.Application.Bookings;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.PhoneNumbers;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.RoomRatePlans.Models;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.Bookings.Commands.CreateBooking;

public sealed record CreateBookingCommand(
    int RoomTypeId,
    DateOnly CheckInDate,
    DateOnly CheckOutDate,
    int Adults,
    int Children,
    bool PetsIncluded,
    string GuestFullName,
    string GuestPhoneNumber,
    string? GuestEmail,
    string? SpecialRequests,
    decimal? ExpectedTotalAmount = null,
    IReadOnlyList<PriceBreakdownDto>? ExpectedPriceBreakdown = null) : IRequest<BookingDto>;

public sealed class CreateBookingCommandHandler(
    IApplicationDbContext context,
    IUser user,
    IKiotVietBookingSyncService kiotVietSyncService) : IRequestHandler<CreateBookingCommand, BookingDto>
{
    public async Task<BookingDto> Handle(
        CreateBookingCommand request,
        CancellationToken cancellationToken)
    {
        var userId = user.Id;

        if (!PhoneNumberNormalizer.TryNormalize(
                request.GuestPhoneNumber,
                out var normalizedGuestPhoneNumber))
        {
            throw new HotelManagement.Application.Common.Exceptions.ValidationException(
            [
                new ValidationFailure(
                    nameof(request.GuestPhoneNumber),
                    PhoneNumberNormalizer.InvalidPhoneNumberMessage)
            ]);
        }

        await using var transaction = await context.Database.BeginTransactionAsync(
            IsolationLevel.Serializable,
            cancellationToken);

        var roomType = await context.RoomTypes
            .FirstOrDefaultAsync(
                type => type.Id == request.RoomTypeId && type.IsActive,
                cancellationToken);

        if (roomType is null)
        {
            throw new NotFoundException(
                nameof(RoomType),
                $"Room type with ID '{request.RoomTypeId}' was not found.");
        }

        if (request.Adults > roomType.MaxAdults
            || request.Children > roomType.MaxChildren
            || request.Adults + request.Children > roomType.MaxOccupancy)
        {
            throw new HotelManagement.Application.Common.Exceptions.ValidationException(
            [
                new ValidationFailure(nameof(request.Adults), "Guest count exceeds this room type's capacity.")
            ]);
        }

        if (request.PetsIncluded && !roomType.AllowsPets)
        {
            throw new HotelManagement.Application.Common.Exceptions.ValidationException(
            [
                new ValidationFailure(nameof(request.PetsIncluded), "This room type does not allow pets.")
            ]);
        }

        var availableCounts = await RoomAvailabilityCalculator.GetAvailableCountsAsync(
            context,
            [roomType.Id],
            request.CheckInDate,
            request.CheckOutDate,
            cancellationToken);

        if (availableCounts.GetValueOrDefault(roomType.Id) < 1)
        {
            throw new BookingConflictException("The selected room type is no longer available for these dates.");
        }

        var publishedPlans = await SeasonalRoomPricing.LoadPublishedPlansAsync(
            context,
            request.CheckInDate,
            request.CheckOutDate,
            cancellationToken);
        var quote = SeasonalRoomPricing.Calculate(
            roomType,
            publishedPlans,
            request.CheckInDate,
            request.CheckOutDate);
        if ((request.ExpectedTotalAmount.HasValue
                && request.ExpectedTotalAmount.Value != quote.TotalPrice)
            || (request.ExpectedPriceBreakdown is not null
                && !request.ExpectedPriceBreakdown.SequenceEqual(quote.PriceBreakdown)))
        {
            throw new BookingPriceChangedException(
                "The room price changed after the quote was shown. Confirm the updated price before booking.",
                new RoomAvailabilityDto(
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
                    quote.PriceBreakdown));
        }

        var isCustomer = !string.IsNullOrWhiteSpace(userId) && user.Roles?.Contains(Roles.Customer) == true;
        var guest = isCustomer
            ? await context.Guests
                .FirstOrDefaultAsync(existingGuest => existingGuest.UserId == userId, cancellationToken)
            : null;

        if (guest is null)
        {
            guest = new Guest
            {
                UserId = isCustomer ? userId : null,
                FullName = request.GuestFullName.Trim(),
                PhoneNumber = normalizedGuestPhoneNumber,
                Email = request.GuestEmail?.Trim()
            };
            context.Guests.Add(guest);
        }
        else
        {
            guest.FullName = request.GuestFullName.Trim();
            guest.PhoneNumber = normalizedGuestPhoneNumber;
            guest.Email = request.GuestEmail?.Trim();
        }

        var nights = quote.Nights;
        var total = quote.TotalPrice;
        var bookingRoom = new BookingRoom
        {
            RoomType = roomType,
            PricePerNight = quote.AveragePricePerNight,
            Nights = nights
        };
        foreach (var rate in quote.NightlyRates)
        {
            bookingRoom.NightlyRates.Add(new BookingRoomNightlyRate
            {
                StayDate = rate.StayDate,
                SeasonName = rate.SeasonName,
                PricePerNight = rate.PricePerNight
            });
        }

        var booking = new Booking
        {
            BookingCode = $"HT-{Guid.NewGuid():N}".ToUpperInvariant(),
            Guest = guest,
            CheckInDate = request.CheckInDate,
            CheckOutDate = request.CheckOutDate,
            Adults = request.Adults,
            Children = request.Children,
            PetsIncluded = request.PetsIncluded,
            Status = BookingStatus.Pending,
            SubTotal = total,
            TotalAmount = total,
            BookingRooms = { bookingRoom },
            SpecialRequests = request.SpecialRequests?.Trim()
        };

        context.Bookings.Add(booking);
        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        var syncedBooking = await kiotVietSyncService.SyncBookingCreatedAsync(booking.Id, cancellationToken);
        return syncedBooking ?? BookingDto.FromEntity(booking);
    }
}

public sealed class CreateBookingCommandValidator : AbstractValidator<CreateBookingCommand>
{
    public CreateBookingCommandValidator()
    {
        RuleFor(command => command.RoomTypeId)
            .GreaterThan(0);

        RuleFor(command => command.CheckInDate)
            .Must(date => date >= DateOnly.FromDateTime(DateTime.Today))
            .WithMessage("Check-in date cannot be in the past.");

        RuleFor(command => command.CheckOutDate)
            .Must((command, date) => date > command.CheckInDate)
            .WithMessage("Check-out date must be after check-in date.");

        RuleFor(command => command.Adults)
            .GreaterThan(0);

        RuleFor(command => command.Children)
            .GreaterThanOrEqualTo(0);

        RuleFor(command => command.GuestFullName)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(command => command.GuestPhoneNumber)
            .NotEmpty()
            .MaximumLength(30);

        RuleFor(command => command.GuestPhoneNumber)
            .Must(phoneNumber => PhoneNumberNormalizer.TryNormalize(phoneNumber, out _))
            .WithMessage(PhoneNumberNormalizer.InvalidPhoneNumberMessage);

        RuleFor(command => command.GuestEmail)
            .EmailAddress()
            .MaximumLength(256)
            .When(command => !string.IsNullOrWhiteSpace(command.GuestEmail));

        RuleFor(command => command.SpecialRequests)
            .MaximumLength(1000);

        RuleFor(command => command.ExpectedTotalAmount)
            .GreaterThanOrEqualTo(0)
            .When(command => command.ExpectedTotalAmount.HasValue);

        RuleForEach(command => command.ExpectedPriceBreakdown)
            .ChildRules(breakdown =>
            {
                breakdown.RuleFor(item => item.SeasonName).NotEmpty().MaximumLength(100);
                breakdown.RuleFor(item => item.Nights).GreaterThan(0);
                breakdown.RuleFor(item => item.PricePerNight).GreaterThan(0);
                breakdown.RuleFor(item => item.TotalPrice).GreaterThan(0);
            })
            .When(command => command.ExpectedPriceBreakdown is not null);
    }
}
