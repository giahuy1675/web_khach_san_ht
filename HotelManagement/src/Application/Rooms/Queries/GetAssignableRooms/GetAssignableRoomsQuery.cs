using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.Rooms.Models;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.Rooms.Queries.GetAssignableRooms;

[Authorize(Roles = $"{Roles.Administrator},{Roles.Receptionist}")]
public sealed record GetAssignableRoomsQuery(int BookingId, int BookingRoomId)
    : IRequest<IReadOnlyList<RoomDto>>;

public sealed class GetAssignableRoomsQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetAssignableRoomsQuery, IReadOnlyList<RoomDto>>
{
    public async Task<IReadOnlyList<RoomDto>> Handle(
        GetAssignableRoomsQuery request,
        CancellationToken cancellationToken)
    {
        var booking = await context.Bookings
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == request.BookingId, cancellationToken);

        if (booking is null)
        {
            throw new NotFoundException(
                nameof(Booking),
                $"Booking with ID '{request.BookingId}' was not found.");
        }

        if (booking.Status is not BookingStatus.Pending and not BookingStatus.Confirmed)
        {
            throw new ResourceConflictException("Rooms can only be assigned to pending or confirmed bookings.");
        }

        var bookingRoom = await context.BookingRooms
            .AsNoTracking()
            .FirstOrDefaultAsync(
                item => item.Id == request.BookingRoomId && item.BookingId == request.BookingId,
                cancellationToken);

        if (bookingRoom is null)
        {
            throw new NotFoundException(
                nameof(BookingRoom),
                $"Booking room with ID '{request.BookingRoomId}' was not found.");
        }

        var rooms = await context.Rooms
            .AsNoTracking()
            .Include(room => room.RoomType)
            .Where(room => room.RoomTypeId == bookingRoom.RoomTypeId
                && room.Status != RoomStatus.Cleaning
                && room.Status != RoomStatus.Maintenance)
            .Where(room => !context.BookingRooms.Any(assignedRoom =>
                assignedRoom.RoomId == room.Id
                && assignedRoom.Id != bookingRoom.Id
                && assignedRoom.Booking.CheckInDate < booking.CheckOutDate
                && assignedRoom.Booking.CheckOutDate > booking.CheckInDate
                && (assignedRoom.Booking.Status == BookingStatus.Pending
                    || assignedRoom.Booking.Status == BookingStatus.Confirmed
                    || assignedRoom.Booking.Status == BookingStatus.CheckedIn)))
            .OrderBy(room => room.RoomNumber)
            .ToListAsync(cancellationToken);

        return rooms.Select(RoomDto.FromEntity).ToList();
    }
}

public sealed class GetAssignableRoomsQueryValidator : AbstractValidator<GetAssignableRoomsQuery>
{
    public GetAssignableRoomsQueryValidator()
    {
        RuleFor(query => query.BookingId).GreaterThan(0);
        RuleFor(query => query.BookingRoomId).GreaterThan(0);
    }
}
