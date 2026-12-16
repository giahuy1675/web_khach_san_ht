using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Integrations.KiotViet.Commands.ActivateKiotVietIntegration;
using HotelManagement.Application.Integrations.KiotViet.Commands.CreateKiotVietIntegration;
using HotelManagement.Application.Integrations.KiotViet.Commands.DeleteKiotVietIntegration;
using HotelManagement.Application.Integrations.KiotViet.Commands.SaveKiotVietRoomMappings;
using HotelManagement.Application.Integrations.KiotViet.Commands.TestKiotVietIntegration;
using HotelManagement.Application.Integrations.KiotViet.Commands.UpdateKiotVietIntegration;
using HotelManagement.Application.Integrations.KiotViet.Models;
using HotelManagement.Application.Integrations.KiotViet.Queries.GetKiotVietIntegrations;
using HotelManagement.Application.Integrations.KiotViet.Queries.GetKiotVietRoomClasses;
using HotelManagement.Domain.Constants;
using Microsoft.AspNetCore.Http.HttpResults;

namespace HotelManagement.Web.Endpoints;

public sealed class KiotVietIntegrations : IEndpointGroup
{
    public static void Map(RouteGroupBuilder groupBuilder)
    {
        groupBuilder.RequireAuthorization(policy => policy.RequireRole(Roles.Administrator));

        groupBuilder.MapGet(GetKiotVietIntegrations, "")
            .Produces(StatusCodes.Status401Unauthorized)
            .Produces(StatusCodes.Status403Forbidden);

        groupBuilder.MapPost(CreateKiotVietIntegration, "")
            .Produces(StatusCodes.Status400BadRequest);

        groupBuilder.MapPut(UpdateKiotVietIntegration, "{id:int}")
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapPost(ActivateKiotVietIntegration, "{id:int}/activate")
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapDelete(DeleteKiotVietIntegration, "{id:int}")
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapPost(TestKiotVietIntegration, "{id:int}/test")
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapPost(TestKiotVietCredentials, "test-credentials")
            .Produces(StatusCodes.Status400BadRequest);

        groupBuilder.MapGet(GetKiotVietRoomClasses, "{id:int}/room-classes")
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapPut(SaveKiotVietRoomMappings, "{id:int}/room-mappings")
            .Produces(StatusCodes.Status404NotFound);
    }

    [EndpointSummary("List KiotViet integrations")]
    [EndpointDescription("Returns all saved KiotViet store configurations. Administrators only.")]
    public static async Task<Ok<IReadOnlyList<KiotVietIntegrationDto>>> GetKiotVietIntegrations(
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetKiotVietIntegrationsQuery(), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Create KiotViet integration")]
    [EndpointDescription("Creates a new KiotViet store configuration. Administrators only.")]
    public static async Task<Created<KiotVietIntegrationDto>> CreateKiotVietIntegration(
        CreateKiotVietIntegrationRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new CreateKiotVietIntegrationCommand(
                request.ConnectionName,
                request.Retailer,
                request.ClientId,
                request.PublicApiKey,
                request.BaseUrl,
                request.IsActive),
            cancellationToken);

        return TypedResults.Created($"/api/KiotVietIntegrations/{result.Id}", result);
    }

    [EndpointSummary("Update KiotViet integration")]
    [EndpointDescription("Updates a saved KiotViet store configuration. Leave PublicApiKey blank to keep existing key.")]
    public static async Task<Ok<KiotVietIntegrationDto>> UpdateKiotVietIntegration(
        int id,
        UpdateKiotVietIntegrationRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new UpdateKiotVietIntegrationCommand(
                id,
                request.ConnectionName,
                request.Retailer,
                request.ClientId,
                request.PublicApiKey,
                request.BaseUrl,
                request.IsActive),
            cancellationToken);

        return TypedResults.Ok(result);
    }

    [EndpointSummary("Activate KiotViet integration")]
    [EndpointDescription("Marks a saved KiotViet configuration as the active store for synchronization.")]
    public static async Task<Ok<KiotVietIntegrationDto>> ActivateKiotVietIntegration(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new ActivateKiotVietIntegrationCommand(id), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Delete KiotViet integration")]
    [EndpointDescription("Deletes a saved KiotViet store configuration.")]
    public static async Task<NoContent> DeleteKiotVietIntegration(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(new DeleteKiotVietIntegrationCommand(id), cancellationToken);
        return TypedResults.NoContent();
    }

    [EndpointSummary("Test saved KiotViet integration")]
    [EndpointDescription("Tests connectivity to KiotViet for a saved configuration and persists the test result.")]
    public static async Task<Ok<KiotVietTestResponse>> TestKiotVietIntegration(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new TestKiotVietIntegrationCommand(id), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Test KiotViet credentials")]
    [EndpointDescription("Tests unsaved KiotViet credentials directly against the KiotViet Hotel API.")]
    public static async Task<Ok<KiotVietConnectionTestResult>> TestKiotVietCredentials(
        TestKiotVietCredentialsRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new TestKiotVietCredentialsCommand(request.BaseUrl, request.PublicApiKey),
            cancellationToken);

        return TypedResults.Ok(result);
    }

    [EndpointSummary("Get KiotViet room classes and mappings")]
    [EndpointDescription("Fetches room classes from KiotViet and returns saved mappings for this configuration.")]
    public static async Task<Ok<KiotVietRoomMappingOverviewDto>> GetKiotVietRoomClasses(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetKiotVietRoomClassesQuery(id), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Save KiotViet room mappings")]
    [EndpointDescription("Saves room type mappings between local room types and KiotViet room classes.")]
    public static async Task<Ok<IReadOnlyList<KiotVietRoomMappingDto>>> SaveKiotVietRoomMappings(
        int id,
        SaveKiotVietRoomMappingsRequest request,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(
            new SaveKiotVietRoomMappingsCommand(id, request.Mappings),
            cancellationToken);

        return TypedResults.Ok(result);
    }

    public sealed record SaveKiotVietRoomMappingsRequest(
        IReadOnlyList<SaveKiotVietRoomMappingItem> Mappings);

    public sealed record CreateKiotVietIntegrationRequest(
        string ConnectionName,
        string Retailer,
        string? ClientId,
        string PublicApiKey,
        string? BaseUrl,
        bool IsActive);

    public sealed record UpdateKiotVietIntegrationRequest(
        string ConnectionName,
        string Retailer,
        string? ClientId,
        string? PublicApiKey,
        string? BaseUrl,
        bool IsActive);

    public sealed record TestKiotVietCredentialsRequest(
        string? BaseUrl,
        string PublicApiKey);
}
