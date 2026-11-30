using HotelManagement.Application.Amenities.Commands.CreateAmenity;
using HotelManagement.Application.Amenities.Commands.DeleteAmenity;
using HotelManagement.Application.Amenities.Commands.UpdateAmenity;
using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Amenities.Queries.GetAmenityById;
using HotelManagement.Application.Amenities.Queries.GetAmenities;
using HotelManagement.Domain.Constants;
using Microsoft.AspNetCore.Http.HttpResults;
using System.ComponentModel.DataAnnotations;

namespace HotelManagement.Web.Endpoints;

public sealed class Amenities : IEndpointGroup
{
    public static void Map(RouteGroupBuilder groupBuilder)
    {
        groupBuilder.RequireAuthorization(policy => policy.RequireRole(Roles.Administrator));

        groupBuilder.MapGet(GetAmenities, "")
            .Produces(StatusCodes.Status401Unauthorized)
            .Produces(StatusCodes.Status403Forbidden);

        groupBuilder.MapGet(GetAmenityById, "{id:int}")
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapPost(CreateAmenity, "")
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status409Conflict);

        groupBuilder.MapPut(UpdateAmenity, "{id:int}")
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict);

        groupBuilder.MapDelete(DeleteAmenity, "{id:int}")
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict);
    }

    [EndpointSummary("List amenities")]
    [EndpointDescription("Returns all amenities for administrators to manage and assign to room types.")]
    public static async Task<Ok<IReadOnlyList<AmenityDto>>> GetAmenities(
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetAmenitiesQuery(), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Get an amenity")]
    [EndpointDescription("Returns an amenity by ID. Administrators only.")]
    public static async Task<Ok<AmenityDto>> GetAmenityById(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetAmenityByIdQuery(id), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Create an amenity")]
    [EndpointDescription("Adds an amenity to the catalog. Administrators only.")]
    public static async Task<Created<AmenityDto>> CreateAmenity(
        CreateAmenityRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new CreateAmenityCommand(request.Category, request.Name, request.IconName),
            cancellationToken);

        return TypedResults.Created($"/api/Amenities/{result.Id}", result);
    }

    [EndpointSummary("Update an amenity")]
    [EndpointDescription("Updates an amenity in the catalog. Administrators only.")]
    public static async Task<Ok<AmenityDto>> UpdateAmenity(
        int id,
        UpdateAmenityRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new UpdateAmenityCommand(id, request.Category, request.Name, request.IconName),
            cancellationToken);

        return TypedResults.Ok(result);
    }

    [EndpointSummary("Delete an unused amenity")]
    [EndpointDescription("Deletes an amenity only after it has been removed from all room types. Administrators only.")]
    public static async Task<NoContent> DeleteAmenity(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(new DeleteAmenityCommand(id), cancellationToken);
        return TypedResults.NoContent();
    }
}

/// <summary>Fields used to add an amenity to the catalog.</summary>
public sealed record CreateAmenityRequest
{
    [Required, StringLength(120)]
    public required string Category { get; init; }

    [Required, StringLength(200)]
    public required string Name { get; init; }

    [StringLength(50)]
    public string? IconName { get; init; }
}

/// <summary>Replacement fields for an amenity in the catalog.</summary>
public sealed record UpdateAmenityRequest
{
    [Required, StringLength(120)]
    public required string Category { get; init; }

    [Required, StringLength(200)]
    public required string Name { get; init; }

    [StringLength(50)]
    public string? IconName { get; init; }
}
