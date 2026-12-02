using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.Rooms.Models;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.Rooms.Queries.GetRooms;

[Authorize(Roles = $"{Roles.Administrator},{Roles.Receptionist}")]
public sealed record GetRoomsQuery(int? RoomTypeId, RoomStatus? Status)
    : IRequest<IReadOnlyList<RoomDto>>;

public sealed class GetRoomsQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetRoomsQuery, IReadOnlyList<RoomDto>>
{
    public async Task<IReadOnlyList<RoomDto>> Handle(
        GetRoomsQuery request,
        CancellationToken cancellationToken)
    {
        var query = context.Rooms
            .AsNoTracking()
            .Include(room => room.RoomType)
            .Include(room => room.BookingRooms
                .Where(bookingRoom => bookingRoom.Booking.Status == BookingStatus.CheckedIn))
                .ThenInclude(bookingRoom => bookingRoom.Booking)
                    .ThenInclude(booking => booking.Guest)
            .AsQueryable();

        if (request.RoomTypeId.HasValue)
        {
            query = query.Where(room => room.RoomTypeId == request.RoomTypeId.Value);
        }

        if (request.Status.HasValue)
        {
            query = query.Where(room => room.Status == request.Status.Value);
        }

        var rooms = await query
            .OrderBy(room => room.Floor)
            .ThenBy(room => room.RoomNumber)
            .ToListAsync(cancellationToken);

        return rooms.Select(RoomDto.FromEntity).ToList();
    }
}

public sealed class GetRoomsQueryValidator : AbstractValidator<GetRoomsQuery>
{
    public GetRoomsQueryValidator()
    {
        RuleFor(query => query.RoomTypeId)
            .GreaterThan(0)
            .When(query => query.RoomTypeId.HasValue);

        RuleFor(query => query.Status)
            .IsInEnum()
            .When(query => query.Status.HasValue);
    }
}
