namespace HotelManagement.Application.Common.Exceptions;

public class BookingConflictException : Exception
{
    public BookingConflictException(string message) : base(message) { }
}
