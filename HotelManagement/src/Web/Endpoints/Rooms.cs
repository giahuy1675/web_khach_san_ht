using HotelManagement.Application.Rooms.Commands.ChangeRoomStatus;
using HotelManagement.Application.Rooms.Commands.CreateRoom;
using HotelManagement.Application.Rooms.Commands.DeleteRoom;
using HotelManagement.Application.Rooms.Commands.UpdateRoom;
using HotelManagement.Application.Rooms.Models;
using HotelManagement.Application.Rooms.Queries.GetAssignableRooms;
using HotelManagement.Application.Rooms.Queries.GetRooms;
using HotelManagement.Domain.Enums;
using Microsoft.AspNetCore.Http.HttpResults;
using System.ComponentModel.DataAnnotations;

namespace HotelManagement.Web.Endpoints;

public sealed class Rooms : IEndpointGroup
{
    public static void Map(RouteGroupBuilder groupBuilder)
    {
        groupBuilder.MapGet(GetRooms, "")
            .RequireAuthorization();

        groupBuilder.MapGet(GetAssignableRooms, "assignable")
            .RequireAuthorization()
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict);

        groupBuilder.MapPost(CreateRoom, "")
            .RequireAuthorization()
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict);

        groupBuilder.MapPut(UpdateRoom, "{id:int}")
            .RequireAuthorization()
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict);

        groupBuilder.MapDelete(DeleteRoom, "{id:int}")
            .RequireAuthorization()
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict);

        groupBuilder.MapPut(ChangeRoomStatus, "{id:int}/status")
            .RequireAuthorization()
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict);
    }

    [EndpointSummary("List physical rooms")]
    [EndpointDescription("Lists rooms with optional room type and status filters, including the active checked-in booking linked to each physical room.")]
    public static async Task<Ok<IReadOnlyList<RoomDto>>> GetRooms(
        int? roomTypeId,
        RoomStatus? status,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetRoomsQuery(roomTypeId, status), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("List rooms assignable to a booking")]
    [EndpointDescription("Returns rooms of the booked type that have no overlapping active booking.")]
    public static async Task<Ok<IReadOnlyList<RoomDto>>> GetAssignableRooms(
        int bookingId,
        int bookingRoomId,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new GetAssignableRoomsQuery(bookingId, bookingRoomId),
            cancellationToken);

        return TypedResults.Ok(result);
    }

    [EndpointSummary("Create a physical room")]
    [EndpointDescription("Creates an available room under an active room type. Administrators only.")]
    public static async Task<Created<RoomDto>> CreateRoom(
        CreateRoomRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new CreateRoomCommand(
                request.RoomNumber,
                request.Floor,
                request.RoomTypeId,
                request.Notes),
            cancellationToken);

        return TypedResults.Created($"/api/Rooms/{result.Id}", result);
    }

    [EndpointSummary("Update a physical room")]
    [EndpointDescription("Updates room details. Changing room type is blocked when the room has booking history. Administrators only.")]
    public static async Task<Ok<RoomDto>> UpdateRoom(
        int id,
        UpdateRoomRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new UpdateRoomCommand(
                id,
                request.RoomNumber,
                request.Floor,
                request.RoomTypeId,
                request.Notes),
            cancellationToken);

        return TypedResults.Ok(result);
    }

    [EndpointSummary("Delete a physical room")]
    [EndpointDescription("Deletes a room only when it has no booking history. Administrators only.")]
    public static async Task<NoContent> DeleteRoom(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(new DeleteRoomCommand(id), cancellationToken);
        return TypedResults.NoContent();
    }

    [EndpointSummary("Change room operational status")]
    [EndpointDescription("Receptionists and administrators can mark rooms available, cleaning, or maintenance. Booking check-in/out controls occupied status.")]
    public static async Task<NoContent> ChangeRoomStatus(
        int id,
        ChangeRoomStatusRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(
            new ChangeRoomStatusCommand(id, request.Status),
            cancellationToken);

        return TypedResults.NoContent();
    }
}

/// <summary>Room details required to create a physical room.</summary>
public sealed record CreateRoomRequest
{
    [Required, StringLength(20)]
    public required string RoomNumber { get; init; }

    [Range(0, 100)]
    public required int Floor { get; init; }

    [Range(1, int.MaxValue)]
    public required int RoomTypeId { get; init; }

    [StringLength(500)]
    public string? Notes { get; init; }
}

/// <summary>Replacement room details used by administrators.</summary>
public sealed record UpdateRoomRequest
{
    [Required, StringLength(20)]
    public required string RoomNumber { get; init; }

    [Range(0, 100)]
    public required int Floor { get; init; }

    [Range(1, int.MaxValue)]
    public required int RoomTypeId { get; init; }

    [StringLength(500)]
    public string? Notes { get; init; }
}

/// <summary>Operational status requested for a physical room.</summary>
public sealed record ChangeRoomStatusRequest
{
    public required RoomStatus Status { get; init; }
}
