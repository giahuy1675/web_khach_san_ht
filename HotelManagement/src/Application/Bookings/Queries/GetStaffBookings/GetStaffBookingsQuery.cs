using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Bookings.Queries.GetStaffBookings;

[Authorize(Roles = $"{Roles.Administrator},{Roles.Receptionist}")]
public sealed record GetStaffBookingsQuery : IRequest<IReadOnlyList<BookingDto>>;

public sealed class GetStaffBookingsQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetStaffBookingsQuery, IReadOnlyList<BookingDto>>
{
    public async Task<IReadOnlyList<BookingDto>> Handle(
        GetStaffBookingsQuery request,
        CancellationToken cancellationToken)
    {
        var bookings = await context.Bookings
            .AsNoTracking()
            .Include(booking => booking.Guest)
            .Include(booking => booking.BookingRooms)
                .ThenInclude(room => room.RoomType)
            .Include(booking => booking.BookingRooms)
                .ThenInclude(room => room.Room)
            .OrderByDescending(booking => booking.Created)
            .Take(100)
            .ToListAsync(cancellationToken);

        return bookings.Select(BookingDto.FromEntity).ToList();
    }
}
