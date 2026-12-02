using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Constants;

namespace HotelManagement.Application.Bookings.Queries.GetMyBookings;

[Authorize(Roles = Roles.Customer)]
public sealed record GetMyBookingsQuery : IRequest<IReadOnlyList<BookingDto>>;

public sealed class GetMyBookingsQueryHandler(
    IApplicationDbContext context,
    IUser user) : IRequestHandler<GetMyBookingsQuery, IReadOnlyList<BookingDto>>
{
    public async Task<IReadOnlyList<BookingDto>> Handle(
        GetMyBookingsQuery request,
        CancellationToken cancellationToken)
    {
        var userId = user.Id;
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new UnauthorizedAccessException();
        }

        var bookings = await context.Bookings
            .AsNoTracking()
            .Where(booking => booking.Guest.UserId == userId)
            .Include(booking => booking.Guest)
            .Include(booking => booking.BookingRooms)
                .ThenInclude(room => room.RoomType)
            .Include(booking => booking.BookingRooms)
                .ThenInclude(room => room.Room)
            .Include(booking => booking.BookingRooms)
                .ThenInclude(room => room.NightlyRates)
            .OrderByDescending(booking => booking.Created)
            .Take(100)
            .ToListAsync(cancellationToken);

        return bookings.Select(BookingDto.FromEntity).ToList();
    }
}
