using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.RoomTypes.Commands.CreateRoomType;
using HotelManagement.Application.RoomTypes.Commands.DeactivateRoomType;
using HotelManagement.Application.RoomTypes.Commands.SetRoomTypeAmenities;
using HotelManagement.Application.RoomTypes.Commands.SetRoomTypeAmenityGroups;
using HotelManagement.Application.RoomTypes.Commands.UpdateRoomType;
using HotelManagement.Application.RoomTypes.Models;
using HotelManagement.Application.RoomTypes.Queries.GetActiveRoomTypes;
using HotelManagement.Application.RoomTypes.Queries.GetRoomTypeById;
using HotelManagement.Application.RoomTypes.Queries.GetRoomTypesForManagement;
using Microsoft.AspNetCore.Http.HttpResults;
using System.ComponentModel.DataAnnotations;

namespace HotelManagement.Web.Endpoints;

public sealed class RoomTypes : IEndpointGroup
{
    public static void Map(RouteGroupBuilder groupBuilder)
    {
        groupBuilder.MapGet(GetActiveRoomTypes, "")
            .AllowAnonymous();

        groupBuilder.MapGet(GetRoomTypeById, "{id:int}")
            .AllowAnonymous()
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapGet(GetRoomTypesForManagement, "manage")
            .RequireAuthorization();

        groupBuilder.MapPost(CreateRoomType, "")
            .RequireAuthorization()
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status409Conflict);

        groupBuilder.MapPut(UpdateRoomType, "{id:int}")
            .RequireAuthorization()
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict);

        groupBuilder.MapPut(SetRoomTypeAmenities, "{id:int}/amenities")
            .RequireAuthorization()
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapPut(SetRoomTypeAmenityGroups, "{id:int}/amenity-groups")
            .RequireAuthorization()
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapDelete(DeactivateRoomType, "{id:int}")
            .RequireAuthorization()
            .Produces(StatusCodes.Status404NotFound);
    }

    [EndpointSummary("List active room types")]
    [EndpointDescription("Returns public room types available for booking.")]
    public static async Task<Ok<IReadOnlyList<RoomTypeDto>>> GetActiveRoomTypes(
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetActiveRoomTypesQuery(), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Get a room type")]
    [EndpointDescription("Returns details for an active room type.")]
    public static async Task<Ok<RoomTypeDto>> GetRoomTypeById(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetRoomTypeByIdQuery(id), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("List room types for management")]
    [EndpointDescription("Administrators can list active and inactive room types.")]
    public static async Task<Ok<IReadOnlyList<RoomTypeDto>>> GetRoomTypesForManagement(
        bool includeInactive,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new GetRoomTypesForManagementQuery(includeInactive),
            cancellationToken);

        return TypedResults.Ok(result);
    }

    [EndpointSummary("Create a room type")]
    [EndpointDescription("Creates a room type. Administrators only.")]
    public static async Task<Created<RoomTypeDto>> CreateRoomType(
        CreateRoomTypeRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new CreateRoomTypeCommand(
                request.Name,
                request.Description,
                request.BasePricePerNight,
                request.AreaSqm,
                request.BedType,
                request.ViewType,
                request.MaxAdults,
                request.MaxChildren,
                request.MaxOccupancy,
                request.AllowsPets),
            cancellationToken);

        return TypedResults.Created($"/api/RoomTypes/{result.Id}", result);
    }

    [EndpointSummary("Update a room type")]
    [EndpointDescription("Updates a room type or reactivates/deactivates it. Administrators only.")]
    public static async Task<Ok<RoomTypeDto>> UpdateRoomType(
        int id,
        UpdateRoomTypeRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new UpdateRoomTypeCommand(
                id,
                request.Name,
                request.Description,
                request.BasePricePerNight,
                request.AreaSqm,
                request.BedType,
                request.ViewType,
                request.MaxAdults,
                request.MaxChildren,
                request.MaxOccupancy,
                request.AllowsPets,
                request.IsActive),
            cancellationToken);

        return TypedResults.Ok(result);
    }

    [EndpointSummary("Set amenities for a room type")]
    [EndpointDescription("Replaces the complete amenity list for a room type. Administrators only; an empty list removes all amenities.")]
    public static async Task<Ok<IReadOnlyList<AmenityDto>>> SetRoomTypeAmenities(
        int id,
        SetRoomTypeAmenitiesRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new SetRoomTypeAmenitiesCommand(id, request.AmenityIds),
            cancellationToken);

        return TypedResults.Ok(result);
    }

    [EndpointSummary("Set amenity groups for a room type")]
    [EndpointDescription("Replaces the assigned reusable amenity groups. Administrators only.")]
    public static async Task<NoContent> SetRoomTypeAmenityGroups(
        int id,
        SetRoomTypeAmenityGroupsRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(new SetRoomTypeAmenityGroupsCommand(id, request.GroupIds), cancellationToken);
        return TypedResults.NoContent();
    }

    [EndpointSummary("Deactivate a room type")]
    [EndpointDescription("Hides the room type from public searches without removing booking history. Administrators only.")]
    public static async Task<NoContent> DeactivateRoomType(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(new DeactivateRoomTypeCommand(id), cancellationToken);
        return TypedResults.NoContent();
    }
}

/// <summary>Fields required to create a room type.</summary>
public sealed record CreateRoomTypeRequest
{
    [Required, StringLength(200)]
    public required string Name { get; init; }

    [Required, StringLength(2000)]
    public required string Description { get; init; }

    [Range(typeof(decimal), "0.01", "999999999")]
    public required decimal BasePricePerNight { get; init; }

    [Range(1, 10000)]
    public required int AreaSqm { get; init; }

    [Required, StringLength(150)]
    public required string BedType { get; init; }

    [Required, StringLength(150)]
    public required string ViewType { get; init; }

    [Range(1, 100)]
    public required int MaxAdults { get; init; }

    [Range(0, 100)]
    public required int MaxChildren { get; init; }

    [Range(1, 100)]
    public required int MaxOccupancy { get; init; }

    public bool AllowsPets { get; init; }
}

/// <summary>Replacement room type details used by administrators.</summary>
public sealed record UpdateRoomTypeRequest
{
    [Required, StringLength(200)]
    public required string Name { get; init; }

    [Required, StringLength(2000)]
    public required string Description { get; init; }

    [Range(typeof(decimal), "0.01", "999999999")]
    public required decimal BasePricePerNight { get; init; }

    [Range(1, 10000)]
    public required int AreaSqm { get; init; }

    [Required, StringLength(150)]
    public required string BedType { get; init; }

    [Required, StringLength(150)]
    public required string ViewType { get; init; }

    [Range(1, 100)]
    public required int MaxAdults { get; init; }

    [Range(0, 100)]
    public required int MaxChildren { get; init; }

    [Range(1, 100)]
    public required int MaxOccupancy { get; init; }

    public bool AllowsPets { get; init; }

    public required bool IsActive { get; init; }
}

/// <summary>Replacement amenity IDs assigned to a room type.</summary>
public sealed record SetRoomTypeAmenitiesRequest
{
    [Required, MaxLength(100)]
    public required int[] AmenityIds { get; init; }
}

/// <summary>Replacement amenity group IDs assigned to a room type.</summary>
public sealed record SetRoomTypeAmenityGroupsRequest
{
    [Required, MaxLength(100)]
    public required int[] GroupIds { get; init; }
}
