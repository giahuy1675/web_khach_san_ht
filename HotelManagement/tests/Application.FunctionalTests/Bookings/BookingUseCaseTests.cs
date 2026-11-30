using HotelManagement.Application.Bookings.Commands.CancelMyBooking;
using HotelManagement.Application.Bookings.Commands.CreateBooking;
using HotelManagement.Application.Bookings.Queries.GetBookingById;
using HotelManagement.Application.Bookings.Queries.GetStaffBookings;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.FunctionalTests.Bookings;

public sealed class BookingUseCaseTests : TestBase
{
    [Test]
    public async Task CustomerCanCreateAndCancelOwnBooking()
    {
        var userId = await TestApp.RunAsUserAsync(
            "booking-customer@local",
            "Customer123!",
            [Roles.Customer]);
        var roomType = await CreateRoomTypeWithRoomAsync();
        var checkIn = DateOnly.FromDateTime(DateTime.Today.AddDays(10));

        var booking = await TestApp.SendAsync(CreateBooking(roomType.Id, checkIn));

        booking.Status.ShouldBe(BookingStatus.Pending);
        booking.TotalAmount.ShouldBe(360m);
        booking.Rooms.Count.ShouldBe(1);

        var storedBooking = await TestApp.FindAsync<Booking>(booking.Id);
        storedBooking.ShouldNotBeNull();
        storedBooking!.Status.ShouldBe(BookingStatus.Pending);
        storedBooking.TotalAmount.ShouldBe(360m);

        var guest = await TestApp.FindAsync<Guest>(storedBooking.GuestId);
        guest.ShouldNotBeNull();
        guest!.UserId.ShouldBe(userId);
        guest.PhoneNumber.ShouldBe("+84901234567");

        await TestApp.SendAsync(new CancelMyBookingCommand(booking.Id));

        var cancelledBooking = await TestApp.FindAsync<Booking>(booking.Id);
        cancelledBooking!.Status.ShouldBe(BookingStatus.Cancelled);
    }

    [Test]
    public async Task CustomerCannotReadAnotherCustomersBooking()
    {
        await TestApp.RunAsUserAsync(
            "booking-owner@local",
            "Customer123!",
            [Roles.Customer]);
        var roomType = await CreateRoomTypeWithRoomAsync();
        var booking = await TestApp.SendAsync(CreateBooking(
            roomType.Id,
            DateOnly.FromDateTime(DateTime.Today.AddDays(14))));

        await TestApp.RunAsUserAsync(
            "booking-other@local",
            "Customer123!",
            [Roles.Customer]);

        await Should.ThrowAsync<NotFoundException>(
            () => TestApp.SendAsync(new GetBookingByIdQuery(booking.Id)));
    }

    [Test]
    public async Task CustomerCannotAccessStaffBookingList()
    {
        await TestApp.RunAsUserAsync(
            "booking-customer@local",
            "Customer123!",
            [Roles.Customer]);

        await Should.ThrowAsync<ForbiddenAccessException>(
            () => TestApp.SendAsync(new GetStaffBookingsQuery()));
    }

    private static async Task<RoomType> CreateRoomTypeWithRoomAsync()
    {
        var roomType = new RoomType
        {
            Code = $"TEST-{Guid.NewGuid():N}",
            Name = "Test room",
            Description = "A room for booking tests.",
            BasePricePerNight = 180m,
            AreaSqm = 25,
            BedType = "Queen",
            ViewType = "City",
            MaxAdults = 2,
            MaxChildren = 1,
            MaxOccupancy = 3,
            AllowsPets = false
        };
        roomType.Rooms.Add(new Room
        {
            RoomNumber = $"T{Guid.NewGuid():N}"[..20],
            Floor = 1
        });

        await TestApp.AddAsync(roomType);
        return roomType;
    }

    private static CreateBookingCommand CreateBooking(int roomTypeId, DateOnly checkIn) =>
        new(
            roomTypeId,
            checkIn,
            checkIn.AddDays(2),
            Adults: 2,
            Children: 0,
            PetsIncluded: false,
            GuestFullName: "Test Guest",
            GuestPhoneNumber: "090 123 4567",
            GuestEmail: "guest@local",
            SpecialRequests: null);
}
