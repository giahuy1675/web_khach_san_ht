using HotelManagement.Application.Amenities.Commands.CreateAmenity;
using HotelManagement.Application.Amenities.Commands.DeleteAmenity;
using HotelManagement.Application.Amenities.Commands.DeleteAmenityGroup;
using HotelManagement.Application.Amenities.Commands.DeleteAmenityGroupById;
using HotelManagement.Application.Amenities.Commands.RenameAmenityGroup;
using HotelManagement.Application.Amenities.Commands.SaveAmenityGroup;
using HotelManagement.Application.Amenities.Commands.UpdateAmenity;
using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Amenities.Queries.GetAmenityById;
using HotelManagement.Application.Amenities.Queries.GetAmenities;
using HotelManagement.Application.Amenities.Queries.GetAmenityGroups;
using HotelManagement.Domain.Constants;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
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

        groupBuilder.MapPut(RenameGroup, "groups")
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict);

        groupBuilder.MapGet(GetGroups, "groups");
        groupBuilder.MapGet(GetGroup, "groups/{id:int}")
            .Produces(StatusCodes.Status404NotFound);
        groupBuilder.MapPost(CreateGroup, "groups")
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status409Conflict);
        groupBuilder.MapPut(UpdateGroup, "groups/{id:int}")
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict);

        groupBuilder.MapDelete(DeleteGroup, "groups")
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status409Conflict);

        groupBuilder.MapDelete(DeleteGroupById, "groups/{id:int}")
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

    [EndpointSummary("Rename an amenity group")]
    [EndpointDescription("Renames all amenities in a group without merging groups. Administrators only.")]
    public static async Task<NoContent> RenameGroup(
        RenameAmenityGroupRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(new RenameAmenityGroupCommand(request.Category, request.NewCategory), cancellationToken);
        return TypedResults.NoContent();
    }

    [EndpointSummary("Delete an unused amenity group")]
    [EndpointDescription("Deletes all amenities in a group only when none are assigned to a room type. Administrators only.")]
    public static async Task<NoContent> DeleteGroup(
        [FromBody] DeleteAmenityGroupRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(new DeleteAmenityGroupCommand(request.Category), cancellationToken);
        return TypedResults.NoContent();
    }

    [EndpointSummary("Delete an unused amenity group by ID")]
    public static async Task<NoContent> DeleteGroupById(
        int id, ISender sender, CancellationToken cancellationToken)
    {
        await sender.Send(new DeleteAmenityGroupByIdCommand(id), cancellationToken);
        return TypedResults.NoContent();
    }

    [EndpointSummary("List amenity groups")]
    public static async Task<Ok<IReadOnlyList<AmenityGroupDto>>> GetGroups(
        ISender sender, CancellationToken cancellationToken) =>
        TypedResults.Ok(await sender.Send(new GetAmenityGroupsQuery(), cancellationToken));

    [EndpointSummary("Get an amenity group")]
    public static async Task<Results<Ok<AmenityGroupDto>, NotFound>> GetGroup(
        int id, ISender sender, CancellationToken cancellationToken)
    {
        var groups = await sender.Send(new GetAmenityGroupsQuery(), cancellationToken);
        var group = groups.FirstOrDefault(item => item.Id == id);
        return group is null ? TypedResults.NotFound() : TypedResults.Ok(group);
    }

    [EndpointSummary("Create an amenity group")]
    public static async Task<Created<AmenityGroupDto>> CreateGroup(
        SaveAmenityGroupRequest request, ISender sender, CancellationToken cancellationToken)
    {
        var group = await sender.Send(new SaveAmenityGroupCommand(null, request.Name, request.IconName, request.Items), cancellationToken);
        return TypedResults.Created($"/api/Amenities/groups/{group.Id}", group);
    }

    [EndpointSummary("Update an amenity group")]
    public static async Task<Ok<AmenityGroupDto>> UpdateGroup(
        int id, SaveAmenityGroupRequest request, ISender sender, CancellationToken cancellationToken)
    {
        var group = await sender.Send(new SaveAmenityGroupCommand(id, request.Name, request.IconName, request.Items), cancellationToken);
        return TypedResults.Ok(group);
    }
}

/// <summary>Group icon, name and complete list of amenity details.</summary>
public sealed record SaveAmenityGroupRequest(
    string Name, string IconName, IReadOnlyList<AmenityGroupItemInput> Items);

/// <summary>Names for renaming an amenity group.</summary>
public sealed record RenameAmenityGroupRequest(
    string Category,
    string NewCategory);

/// <summary>The group to remove along with its unused amenities.</summary>
public sealed record DeleteAmenityGroupRequest(string Category);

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
