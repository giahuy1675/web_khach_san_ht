using HotelManagement.Application.Bookings.Commands.CreateBooking;
using NUnit.Framework;
using Shouldly;

namespace HotelManagement.Application.UnitTests.Bookings;

public class CreateBookingPhoneNumberValidatorTests
{
    [TestCase("090 123 4567", false)]
    [TestCase("+1 (415) 555-2671", false)]
    [TestCase("0123456789", true)]
    [TestCase("555-0100", true)]
    public async Task ValidatesGuestPhoneNumber(string phoneNumber, bool shouldBeInvalid)
    {
        var checkIn = DateOnly.FromDateTime(DateTime.Today.AddDays(1));
        var command = new CreateBookingCommand(
            RoomTypeId: 1,
            CheckInDate: checkIn,
            CheckOutDate: checkIn.AddDays(1),
            Adults: 1,
            Children: 0,
            PetsIncluded: false,
            GuestFullName: "Test Guest",
            GuestPhoneNumber: phoneNumber,
            GuestEmail: null,
            SpecialRequests: null);

        var result = await new CreateBookingCommandValidator().ValidateAsync(command);

        result.Errors
            .Any(error => error.PropertyName == nameof(CreateBookingCommand.GuestPhoneNumber))
            .ShouldBe(shouldBeInvalid);
    }
}
