using FluentValidation;
using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace HotelManagement.Application.Bookings.Queries.GetStaffBookings;

[Authorize(Roles = $"{Roles.Administrator},{Roles.Receptionist}")]
public sealed record GetStaffBookingsQuery(
    string? Search = null,
    BookingStatus? Status = null,
    DateOnly? CheckInFrom = null,
    DateOnly? CheckInTo = null,
    DateOnly? CheckOutFrom = null,
    DateOnly? CheckOutTo = null,
    int PageNumber = 1,
    int PageSize = 10) : IRequest<PagedBookingsDto>;

public sealed class GetStaffBookingsQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetStaffBookingsQuery, PagedBookingsDto>
{
    public async Task<PagedBookingsDto> Handle(
        GetStaffBookingsQuery request,
        CancellationToken cancellationToken)
    {
        IQueryable<Booking> bookingsQuery = context.Bookings.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.Trim().ToLower();
            bookingsQuery = bookingsQuery.Where(booking =>
                booking.BookingCode.ToLower().Contains(search)
                || booking.Guest.FullName.ToLower().Contains(search)
                || booking.Guest.PhoneNumber.Contains(search));
        }

        if (request.Status.HasValue)
        {
            bookingsQuery = bookingsQuery.Where(booking => booking.Status == request.Status.Value);
        }

        if (request.CheckInFrom.HasValue)
        {
            bookingsQuery = bookingsQuery.Where(
                booking => booking.CheckInDate >= request.CheckInFrom.Value);
        }

        if (request.CheckInTo.HasValue)
        {
            bookingsQuery = bookingsQuery.Where(
                booking => booking.CheckInDate <= request.CheckInTo.Value);
        }

        if (request.CheckOutFrom.HasValue)
        {
            bookingsQuery = bookingsQuery.Where(
                booking => booking.CheckOutDate >= request.CheckOutFrom.Value);
        }

        if (request.CheckOutTo.HasValue)
        {
            bookingsQuery = bookingsQuery.Where(
                booking => booking.CheckOutDate <= request.CheckOutTo.Value);
        }

        var totalCount = await bookingsQuery.CountAsync(cancellationToken);
        var bookings = await bookingsQuery
            .Include(booking => booking.Guest)
            .Include(booking => booking.BookingRooms)
                .ThenInclude(room => room.RoomType)
            .Include(booking => booking.BookingRooms)
                .ThenInclude(room => room.Room)
            .Include(booking => booking.BookingRooms)
                .ThenInclude(room => room.NightlyRates)
            .OrderByDescending(booking => booking.Created)
            .ThenByDescending(booking => booking.Id)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedBookingsDto(
            bookings.Select(BookingDto.FromEntity).ToList(),
            totalCount,
            request.PageNumber,
            request.PageSize);
    }
}

public sealed class GetStaffBookingsQueryValidator : AbstractValidator<GetStaffBookingsQuery>
{
    public GetStaffBookingsQueryValidator()
    {
        RuleFor(query => query.Search)
            .MaximumLength(100);

        RuleFor(query => query.PageNumber)
            .InclusiveBetween(1, 1_000_000);

        RuleFor(query => query.PageSize)
            .InclusiveBetween(1, 100);

        RuleFor(query => query.CheckInTo)
            .Must((query, date) => !date.HasValue
                || !query.CheckInFrom.HasValue
                || date.Value >= query.CheckInFrom.Value)
            .WithMessage("Check-in end date must be on or after the start date.");

        RuleFor(query => query.CheckOutTo)
            .Must((query, date) => !date.HasValue
                || !query.CheckOutFrom.HasValue
                || date.Value >= query.CheckOutFrom.Value)
            .WithMessage("Check-out end date must be on or after the start date.");
    }
}
