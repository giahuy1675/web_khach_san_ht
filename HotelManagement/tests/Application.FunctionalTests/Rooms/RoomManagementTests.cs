using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Rooms.Commands.CreateRoom;
using HotelManagement.Application.Rooms.Queries.GetAssignableRooms;
using HotelManagement.Application.RoomTypes.Commands.CreateRoomType;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.FunctionalTests.Rooms;

public sealed class RoomManagementTests : TestBase
{
    [Test]
    public async Task AdministratorCanCreateRoomTypeAndPhysicalRoom()
    {
        await TestApp.RunAsAdministratorAsync();

        var roomType = await TestApp.SendAsync(CreateRoomType());
        var room = await TestApp.SendAsync(
            new CreateRoomCommand("601", 6, roomType.Id, "Near the elevator."));

        room.RoomNumber.ShouldBe("601");
        room.RoomTypeId.ShouldBe(roomType.Id);
        room.Status.ShouldBe(RoomStatus.Available);
    }

    [Test]
    public async Task ReceptionistCanFindRoomsAssignableToBooking()
    {
        await TestApp.RunAsUserAsync(
            "room-receptionist@local",
            "Receptionist123!",
            [Roles.Receptionist]);

        var roomType = new RoomType
        {
            Code = $"TEST-{Guid.NewGuid():N}",
            Name = "Assignable room test",
            Description = "Room type used by the assignment test.",
            BasePricePerNight = 180m,
            AreaSqm = 25,
            BedType = "Queen",
            ViewType = "City",
            MaxAdults = 2,
            MaxChildren = 1,
            MaxOccupancy = 3,
            Rooms =
            {
                new Room { RoomNumber = $"A{Guid.NewGuid():N}"[..20], Floor = 1 },
                new Room { RoomNumber = $"B{Guid.NewGuid():N}"[..20], Floor = 1 }
            }
        };
        await TestApp.AddAsync(roomType);

        var checkIn = DateOnly.FromDateTime(DateTime.Today.AddDays(10));
        var occupiedRoom = roomType.Rooms[0];
        var existingBooking = new Booking
        {
            BookingCode = $"HT-{Guid.NewGuid():N}",
            Guest = new Guest { FullName = "Existing guest", PhoneNumber = "555-0101" },
            CheckInDate = checkIn,
            CheckOutDate = checkIn.AddDays(2),
            Adults = 1,
            Status = BookingStatus.Confirmed,
            BookingRooms =
            {
                new BookingRoom
                {
                    RoomTypeId = roomType.Id,
                    RoomId = occupiedRoom.Id,
                    PricePerNight = 180m,
                    Nights = 2
                }
            }
        };
        await TestApp.AddAsync(existingBooking);

        var targetBookingRoom = new BookingRoom
        {
            RoomTypeId = roomType.Id,
            PricePerNight = 180m,
            Nights = 2
        };
        var targetBooking = new Booking
        {
            BookingCode = $"HT-{Guid.NewGuid():N}",
            Guest = new Guest { FullName = "Target guest", PhoneNumber = "555-0102" },
            CheckInDate = checkIn,
            CheckOutDate = checkIn.AddDays(2),
            Adults = 1,
            Status = BookingStatus.Pending,
            BookingRooms = { targetBookingRoom }
        };
        await TestApp.AddAsync(targetBooking);

        var assignableRooms = await TestApp.SendAsync(
            new GetAssignableRoomsQuery(targetBooking.Id, targetBookingRoom.Id));

        assignableRooms.Select(room => room.Id).ShouldBe(new[] { roomType.Rooms[1].Id });
    }

    [Test]
    public async Task ReceptionistCannotCreateRoomType()
    {
        await TestApp.RunAsUserAsync(
            "room-receptionist@local",
            "Receptionist123!",
            [Roles.Receptionist]);

        await Should.ThrowAsync<ForbiddenAccessException>(
            () => TestApp.SendAsync(CreateRoomType()));
    }

    private static CreateRoomTypeCommand CreateRoomType() =>
        new(
            Code: $"TEST-{Guid.NewGuid():N}",
            Name: "Test room type",
            Description: "Created by the room management functional test.",
            BasePricePerNight: 180m,
            AreaSqm: 25,
            BedType: "Queen",
            ViewType: "City",
            MaxAdults: 2,
            MaxChildren: 1,
            MaxOccupancy: 3,
            AllowsPets: false);
}
