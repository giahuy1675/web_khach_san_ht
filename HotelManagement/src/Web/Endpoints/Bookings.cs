using HotelManagement.Application.Bookings.Commands.AssignRoom;
using HotelManagement.Application.Bookings.Commands.CancelMyBooking;
using HotelManagement.Application.Bookings.Commands.ChangeBookingStatus;
using HotelManagement.Application.Bookings.Commands.CreateBooking;
using HotelManagement.Application.Bookings.Commands.SyncBookingToKiotViet;
using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Bookings.Queries.GetBookingById;
using HotelManagement.Application.Bookings.Queries.GetMyBookings;
using HotelManagement.Application.Bookings.Queries.GetStaffBookings;
using HotelManagement.Application.Bookings.Queries.SearchAvailability;
using HotelManagement.Application.RoomRatePlans.Models;
using HotelManagement.Domain.Enums;
using Microsoft.AspNetCore.Http.HttpResults;

namespace HotelManagement.Web.Endpoints;

public sealed class Bookings : IEndpointGroup
{
    public static void Map(RouteGroupBuilder groupBuilder)
    {
        groupBuilder.MapGet(SearchAvailability, "availability")
            .Produces(StatusCodes.Status400BadRequest)
            .AllowAnonymous();

        groupBuilder.MapPost(CreateBooking, "")
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status409Conflict)
            .AllowAnonymous();

        groupBuilder.MapGet(GetMyBookings, "mine")
            .RequireAuthorization();

        groupBuilder.MapGet(GetStaffBookings, "")
            .RequireAuthorization();

        groupBuilder.MapGet(GetBookingById, "{id:int}")
            .Produces(StatusCodes.Status404NotFound)
            .RequireAuthorization();

        groupBuilder.MapPost(CancelMyBooking, "{id:int}/cancel")
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict)
            .RequireAuthorization();

        groupBuilder.MapPost(AssignRoom, "{id:int}/rooms/{bookingRoomId:int}/assign")
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict)
            .RequireAuthorization();

        groupBuilder.MapPut(ChangeBookingStatus, "{id:int}/status")
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict)
            .RequireAuthorization();

        groupBuilder.MapPost(SyncBookingToKiotViet, "{id:int}/sync-kiotviet")
            .Produces(StatusCodes.Status404NotFound)
            .RequireAuthorization();
    }

    [EndpointSummary("Search room availability")]
    [EndpointDescription("Returns active room types with available inventory for the requested dates and guest count.")]
    public static async Task<Ok<IReadOnlyList<RoomAvailabilityDto>>> SearchAvailability(
        DateOnly checkInDate,
        DateOnly checkOutDate,
        int adults,
        int children,
        bool petsIncluded,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new SearchAvailabilityQuery(checkInDate, checkOutDate, adults, children, petsIncluded),
            cancellationToken);

        return TypedResults.Ok(result);
    }

    [EndpointSummary("Create a booking")]
    [EndpointDescription("Creates a pending booking for an authenticated customer, administrator, or receptionist. One room can be booked per request. Phone numbers are normalized to E.164.")]
    public static async Task<Created<BookingDto>> CreateBooking(
        CreateBookingRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var booking = await sender.Send(
            new CreateBookingCommand(
                request.RoomTypeId,
                request.CheckInDate,
                request.CheckOutDate,
                request.Adults,
                request.Children,
                request.PetsIncluded,
                request.GuestFullName,
                request.GuestPhoneNumber,
                request.GuestEmail,
                request.SpecialRequests,
                request.ExpectedTotalAmount,
                request.ExpectedPriceBreakdown),
            cancellationToken);

        return TypedResults.Created($"/api/Bookings/{booking.Id}", booking);
    }

    [EndpointSummary("List my bookings")]
    [EndpointDescription("Returns bookings owned by the authenticated customer.")]
    public static async Task<Ok<IReadOnlyList<BookingDto>>> GetMyBookings(
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetMyBookingsQuery(), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("List bookings for staff")]
    [EndpointDescription("Searches and returns paged bookings for staff by guest, status, and check-in or check-out date.")]
    public static async Task<Ok<PagedBookingsDto>> GetStaffBookings(
        ISender sender,
        CancellationToken cancellationToken,
        string? search = null,
        BookingStatus? status = null,
        DateOnly? checkInFrom = null,
        DateOnly? checkInTo = null,
        DateOnly? checkOutFrom = null,
        DateOnly? checkOutTo = null,
        int pageNumber = 1,
        int pageSize = 10)
    {
        var result = await sender.Send(
            new GetStaffBookingsQuery(
                search,
                status,
                checkInFrom,
                checkInTo,
                checkOutFrom,
                checkOutTo,
                pageNumber,
                pageSize),
            cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Get a booking")]
    [EndpointDescription("Customers can view their own booking; administrators and receptionists can view any booking.")]
    public static async Task<Ok<BookingDto>> GetBookingById(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetBookingByIdQuery(id), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Cancel my booking")]
    [EndpointDescription("Cancels an owned booking while it is pending or confirmed.")]
    public static async Task<NoContent> CancelMyBooking(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(new CancelMyBookingCommand(id), cancellationToken);
        return TypedResults.NoContent();
    }

    [EndpointSummary("Assign a room")]
    [EndpointDescription("Assigns a physical room to one room entry in a booking. Accessible to administrators and receptionists.")]
    public static async Task<NoContent> AssignRoom(
        int id,
        int bookingRoomId,
        AssignRoomRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(
            new AssignRoomCommand(id, bookingRoomId, request.RoomId),
            cancellationToken);

        return TypedResults.NoContent();
    }

    [EndpointSummary("Change booking status")]
    [EndpointDescription("Administrators and receptionists can confirm, cancel, check in, or check out bookings.")]
    public static async Task<NoContent> ChangeBookingStatus(
        int id,
        ChangeBookingStatusRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(
            new ChangeBookingStatusCommand(id, request.Status),
            cancellationToken);

        return TypedResults.NoContent();
    }

    [EndpointSummary("Sync booking to KiotViet")]
    [EndpointDescription("Manually pushes a booking to the active KiotViet Hotel store.")]
    public static async Task<Ok<BookingDto>> SyncBookingToKiotViet(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new SyncBookingToKiotVietCommand(id), cancellationToken);
        return TypedResults.Ok(result);
    }
}

/// <summary>Customer details and stay preferences used to create a booking.</summary>
public sealed record CreateBookingRequest
{
    public required int RoomTypeId { get; init; }

    public required DateOnly CheckInDate { get; init; }

    public required DateOnly CheckOutDate { get; init; }

    public required int Adults { get; init; }

    public int Children { get; init; }

    public bool PetsIncluded { get; init; }

    public required string GuestFullName { get; init; }

    /// <summary>Vietnamese local phone number or international phone number, normalized to E.164.</summary>
    public required string GuestPhoneNumber { get; init; }

    public string? GuestEmail { get; init; }

    public string? SpecialRequests { get; init; }

    public decimal? ExpectedTotalAmount { get; init; }

    public IReadOnlyList<PriceBreakdownDto>? ExpectedPriceBreakdown { get; init; }
}

/// <summary>Identifies a physical room to assign to a booking.</summary>
public sealed record AssignRoomRequest
{
    public required int RoomId { get; init; }
}

/// <summary>Specifies the requested booking status transition for staff.</summary>
public sealed record ChangeBookingStatusRequest
{
    public required BookingStatus Status { get; init; }
}
