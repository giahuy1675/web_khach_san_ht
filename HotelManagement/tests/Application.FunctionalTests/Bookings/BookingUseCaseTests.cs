using HotelManagement.Application.Bookings.Commands.CancelMyBooking;
using HotelManagement.Application.Bookings.Commands.AssignRoom;
using HotelManagement.Application.Bookings.Commands.ChangeBookingStatus;
using HotelManagement.Application.Bookings.Commands.CreateBooking;
using HotelManagement.Application.Bookings.Queries.GetBookingById;
using HotelManagement.Application.Bookings.Queries.GetStaffBookings;
using HotelManagement.Application.Rooms.Queries.GetRooms;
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
    public async Task ReceptionistCanCreatePendingBookingForWalkInGuest()
    {
        await TestApp.RunAsUserAsync(
            "walk-in-receptionist@local",
            "Receptionist123!",
            [Roles.Receptionist]);
        var roomType = await CreateRoomTypeWithRoomAsync();
        var checkIn = DateOnly.FromDateTime(DateTime.Today.AddDays(10));

        var booking = await TestApp.SendAsync(CreateBooking(roomType.Id, checkIn));
        var storedBooking = await TestApp.FindAsync<Booking>(booking.Id);
        var guest = await TestApp.FindAsync<Guest>(storedBooking!.GuestId);

        booking.Status.ShouldBe(BookingStatus.Pending);
        guest.ShouldNotBeNull();
        guest!.UserId.ShouldBeNull();
        guest.PhoneNumber.ShouldBe("+84901234567");
    }

    [Test]
    public async Task AdministratorCanCreatePendingBookingForWalkInGuest()
    {
        await TestApp.RunAsAdministratorAsync();
        var roomType = await CreateRoomTypeWithRoomAsync();
        var checkIn = DateOnly.FromDateTime(DateTime.Today.AddDays(10));

        var booking = await TestApp.SendAsync(CreateBooking(roomType.Id, checkIn));
        var storedBooking = await TestApp.FindAsync<Booking>(booking.Id);
        var guest = await TestApp.FindAsync<Guest>(storedBooking!.GuestId);

        booking.Status.ShouldBe(BookingStatus.Pending);
        guest.ShouldNotBeNull();
        guest!.UserId.ShouldBeNull();
        guest.PhoneNumber.ShouldBe("+84901234567");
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

    [Test]
    public async Task StaffCanFilterBookingsByCheckInDateAndPageResults()
    {
        await TestApp.RunAsUserAsync(
            "booking-filter-customer@local",
            "Customer123!",
            [Roles.Customer]);
        var roomType = await CreateRoomTypeWithRoomAsync();
        var firstCheckIn = DateOnly.FromDateTime(DateTime.Today.AddDays(10));
        var firstBooking = await TestApp.SendAsync(CreateBooking(roomType.Id, firstCheckIn));
        await TestApp.SendAsync(CreateBooking(roomType.Id, firstCheckIn.AddDays(10)));

        await TestApp.RunAsAdministratorAsync();
        var filteredPage = await TestApp.SendAsync(new GetStaffBookingsQuery(
            Search: "test guest",
            Status: BookingStatus.Pending,
            CheckInFrom: firstCheckIn,
            CheckInTo: firstCheckIn,
            PageNumber: 1,
            PageSize: 1));
        var firstPage = await TestApp.SendAsync(new GetStaffBookingsQuery(
            PageNumber: 1,
            PageSize: 1));
        var secondPage = await TestApp.SendAsync(new GetStaffBookingsQuery(
            PageNumber: 2,
            PageSize: 1));

        filteredPage.TotalCount.ShouldBe(1);
        filteredPage.Items.Single().Id.ShouldBe(firstBooking.Id);
        secondPage.TotalCount.ShouldBe(2);
        secondPage.Items.Count.ShouldBe(1);
        secondPage.Items.Single().Id.ShouldNotBe(firstPage.Items.Single().Id);
    }

    [Test]
    public async Task StaffCheckInAndCheckOutRecordActualTimestamps()
    {
        await TestApp.RunAsUserAsync(
            "booking-timestamp-customer@local",
            "Customer123!",
            [Roles.Customer]);
        var roomType = await CreateRoomTypeWithRoomAsync();
        var booking = await TestApp.SendAsync(CreateBooking(
            roomType.Id,
            DateOnly.FromDateTime(DateTime.Today)));
        var bookingRoom = booking.Rooms.Single();
        var room = roomType.Rooms.Single();

        await TestApp.RunAsAdministratorAsync();
        await TestApp.SendAsync(new AssignRoomCommand(booking.Id, bookingRoom.Id, room.Id));
        await TestApp.SendAsync(new ChangeBookingStatusCommand(booking.Id, BookingStatus.Confirmed));

        var beforeCheckIn = DateTimeOffset.UtcNow;
        await TestApp.SendAsync(new ChangeBookingStatusCommand(booking.Id, BookingStatus.CheckedIn));
        var checkedInBooking = await TestApp.FindAsync<Booking>(booking.Id);

        checkedInBooking.ShouldNotBeNull();
        checkedInBooking!.CheckedInAt.ShouldNotBeNull();
        var checkedInAt = checkedInBooking.CheckedInAt.GetValueOrDefault();
        checkedInAt.ShouldBeGreaterThanOrEqualTo(beforeCheckIn);
        checkedInBooking.CheckedOutAt.ShouldBeNull();

        await TestApp.SendAsync(new ChangeBookingStatusCommand(booking.Id, BookingStatus.CheckedOut));
        var checkedOutBooking = await TestApp.FindAsync<Booking>(booking.Id);

        checkedOutBooking.ShouldNotBeNull();
        checkedOutBooking!.CheckedInAt.ShouldNotBeNull();
        checkedOutBooking.CheckedOutAt.ShouldNotBeNull();
        var checkedOutAt = checkedOutBooking.CheckedOutAt.GetValueOrDefault();
        checkedOutAt.ShouldBeGreaterThanOrEqualTo(checkedInAt);
    }

    [Test]
    public async Task RoomListIncludesTheActiveBookingForAnOccupiedRoom()
    {
        await TestApp.RunAsUserAsync(
            "room-booking-overview-customer@local",
            "Customer123!",
            [Roles.Customer]);
        var roomType = await CreateRoomTypeWithRoomAsync();
        var booking = await TestApp.SendAsync(CreateBooking(
            roomType.Id,
            DateOnly.FromDateTime(DateTime.Today)));
        var bookingRoom = booking.Rooms.Single();
        var room = roomType.Rooms.Single();

        await TestApp.RunAsAdministratorAsync();
        await TestApp.SendAsync(new AssignRoomCommand(booking.Id, bookingRoom.Id, room.Id));
        await TestApp.SendAsync(new ChangeBookingStatusCommand(booking.Id, BookingStatus.Confirmed));
        await TestApp.SendAsync(new ChangeBookingStatusCommand(booking.Id, BookingStatus.CheckedIn));

        var roomList = await TestApp.SendAsync(new GetRoomsQuery(null, null));
        var occupiedRoom = roomList.Single(item => item.Id == room.Id);

        occupiedRoom.Status.ShouldBe(RoomStatus.Occupied);
        occupiedRoom.ActiveBooking.ShouldNotBeNull();
        occupiedRoom.ActiveBooking!.Id.ShouldBe(booking.Id);
        occupiedRoom.ActiveBooking.GuestName.ShouldBe("Test Guest");
        occupiedRoom.ActiveBooking.BookingCode.ShouldBe(booking.BookingCode);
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
