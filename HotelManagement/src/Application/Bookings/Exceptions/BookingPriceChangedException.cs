using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Common.Exceptions;

namespace HotelManagement.Application.Bookings.Exceptions;

public sealed class BookingPriceChangedException(
    string message,
    RoomAvailabilityDto currentQuote) : BookingConflictException(message)
{
    public RoomAvailabilityDto CurrentQuote { get; } = currentQuote;
}
