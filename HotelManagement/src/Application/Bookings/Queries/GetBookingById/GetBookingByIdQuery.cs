using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Bookings.Queries.GetBookingById;

[Authorize(Roles = $"{Roles.Customer},{Roles.Administrator},{Roles.Receptionist}")]
public sealed record GetBookingByIdQuery(int Id) : IRequest<BookingDto>;

public sealed class GetBookingByIdQueryHandler(
    IApplicationDbContext context,
    IUser user) : IRequestHandler<GetBookingByIdQuery, BookingDto>
{
    public async Task<BookingDto> Handle(
        GetBookingByIdQuery request,
        CancellationToken cancellationToken)
    {
        var userId = user.Id;
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new UnauthorizedAccessException();
        }

        var isStaff = user.Roles?.Any(role =>
            role == Roles.Administrator || role == Roles.Receptionist) == true;

        var booking = await context.Bookings
            .AsNoTracking()
            .Where(item => item.Id == request.Id
                && (isStaff || item.Guest.UserId == userId))
            .Include(item => item.Guest)
            .Include(item => item.BookingRooms)
                .ThenInclude(room => room.RoomType)
            .Include(item => item.BookingRooms)
                .ThenInclude(room => room.Room)
            .Include(item => item.BookingRooms)
                .ThenInclude(room => room.NightlyRates)
            .FirstOrDefaultAsync(cancellationToken);

        return booking is null
            ? throw new NotFoundException(
                nameof(Booking),
                $"Booking with ID '{request.Id}' was not found.")
            : BookingDto.FromEntity(booking);
    }
}
