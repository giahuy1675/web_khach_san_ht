using System.ComponentModel.DataAnnotations;
using HotelManagement.Application.CloudinaryImages;
using HotelManagement.Application.CloudinaryImages.Commands;
using HotelManagement.Application.CloudinaryImages.Queries;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Enums;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace HotelManagement.Web.Endpoints;

public sealed class HotelImages : IEndpointGroup
{
    private const long MaximumFileSize = 10 * 1024 * 1024;
    private static readonly HashSet<string> AllowedContentTypes =
        ["image/jpeg", "image/png", "image/webp"];

    public static void Map(RouteGroupBuilder groupBuilder)
    {
        groupBuilder.MapGet(GetHotelGallery, "gallery")
            .AllowAnonymous();

        groupBuilder.MapGet(GetManagedImages, "")
            .RequireAuthorization(policy => policy.RequireRole(Roles.Administrator));

        groupBuilder.MapPost(UploadImage, "")
            .RequireAuthorization(policy => policy.RequireRole(Roles.Administrator))
            .DisableAntiforgery()
            .Produces<CloudinaryImageDto>(StatusCodes.Status201Created)
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status413PayloadTooLarge);

        groupBuilder.MapDelete(DeleteImage, "{id:int}")
            .RequireAuthorization(policy => policy.RequireRole(Roles.Administrator))
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapPut(SetPrimaryImage, "{id:int}/primary")
            .RequireAuthorization(policy => policy.RequireRole(Roles.Administrator))
            .Produces<CloudinaryImageDto>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapPut(ReplaceImage, "{id:int}/replace")
            .RequireAuthorization(policy => policy.RequireRole(Roles.Administrator))
            .DisableAntiforgery()
            .Produces<CloudinaryImageDto>(StatusCodes.Status200OK)
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status413PayloadTooLarge)
            .Produces(StatusCodes.Status404NotFound);
    }

    [EndpointSummary("List public hotel gallery images")]
    public static async Task<Ok<IReadOnlyList<CloudinaryImageDto>>> GetHotelGallery(
        ISender sender,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetHotelGalleryImagesQuery(), cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("List images for an administrator-selected owner")]
    public static async Task<Results<Ok<IReadOnlyList<CloudinaryImageDto>>, BadRequest<string>>> GetManagedImages(
        ImageOwnerType ownerType,
        int? ownerId,
        ISender sender,
        CancellationToken cancellationToken)
    {
        if (!IsValidOwner(ownerType, ownerId))
        {
            return TypedResults.BadRequest("Loại ảnh hoặc chủ sở hữu ảnh không hợp lệ.");
        }

        var result = await sender.Send(
            new GetManagedImagesQuery(ownerType, ownerId),
            cancellationToken);
        return TypedResults.Ok(result);
    }

    [EndpointSummary("Upload an image to Cloudinary")]
    public static async Task<Results<Created<CloudinaryImageDto>, BadRequest<string>, ProblemHttpResult>> UploadImage(
        [FromForm] UploadImageForm form,
        ISender sender,
        CancellationToken cancellationToken)
    {
        if (!IsValidOwner(form.OwnerType, form.OwnerId))
        {
            return TypedResults.BadRequest("Loại ảnh hoặc chủ sở hữu ảnh không hợp lệ.");
        }

        if (form.File is null || form.File.Length == 0)
        {
            return TypedResults.BadRequest("Vui lòng chọn một ảnh hợp lệ.");
        }

        if (form.File.Length > MaximumFileSize)
        {
            return TypedResults.Problem(
                title: "Ảnh vượt quá dung lượng cho phép.",
                detail: "Dung lượng tối đa cho mỗi ảnh là 10 MB.",
                statusCode: StatusCodes.Status413PayloadTooLarge);
        }

        if (!AllowedContentTypes.Contains(form.File.ContentType))
        {
            return TypedResults.BadRequest("Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.");
        }

        if (form.AltText?.Length > 300)
        {
            return TypedResults.BadRequest("Mô tả ảnh tối đa 300 ký tự.");
        }

        await using var stream = form.File.OpenReadStream();
        var image = await sender.Send(
            new UploadCloudinaryImageCommand(
                form.OwnerType,
                form.OwnerId,
                stream,
                form.File.FileName,
                form.File.ContentType,
                form.AltText),
            cancellationToken);

        return TypedResults.Created($"/api/HotelImages/{image.Id}", image);
    }

    [EndpointSummary("Delete a Cloudinary image")]
    public static async Task<NoContent> DeleteImage(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        await sender.Send(new DeleteCloudinaryImageCommand(id), cancellationToken);
        return TypedResults.NoContent();
    }

    [EndpointSummary("Set an image as primary for its owner")]
    public static async Task<Results<Ok<CloudinaryImageDto>, NotFound>> SetPrimaryImage(
        int id,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var image = await sender.Send(new SetPrimaryCloudinaryImageCommand(id), cancellationToken);
        return TypedResults.Ok(image);
    }

    [EndpointSummary("Replace an image without changing its position")]
    public static async Task<Results<Ok<CloudinaryImageDto>, BadRequest<string>, ProblemHttpResult, NotFound>> ReplaceImage(
        int id,
        [FromForm] ReplaceImageForm form,
        ISender sender,
        CancellationToken cancellationToken)
    {
        if (form.File is null || form.File.Length == 0)
        {
            return TypedResults.BadRequest("Vui lòng chọn một ảnh hợp lệ.");
        }

        if (form.File.Length > MaximumFileSize)
        {
            return TypedResults.Problem(
                title: "Ảnh vượt quá dung lượng cho phép.",
                detail: "Dung lượng tối đa cho mỗi ảnh là 10 MB.",
                statusCode: StatusCodes.Status413PayloadTooLarge);
        }

        if (!AllowedContentTypes.Contains(form.File.ContentType))
        {
            return TypedResults.BadRequest("Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.");
        }

        await using var stream = form.File.OpenReadStream();
        var image = await sender.Send(
            new ReplaceCloudinaryImageCommand(
                id,
                stream,
                form.File.FileName,
                form.File.ContentType),
            cancellationToken);
        return TypedResults.Ok(image);
    }

    private static bool IsValidOwner(ImageOwnerType ownerType, int? ownerId) =>
        ownerType switch
        {
            ImageOwnerType.HotelGallery => ownerId is null,
            ImageOwnerType.RoomType or ImageOwnerType.Room => ownerId is > 0,
            _ => false
        };
}

public sealed class UploadImageForm
{
    [Required]
    public required ImageOwnerType OwnerType { get; init; }

    public int? OwnerId { get; init; }

    [Required]
    public required IFormFile File { get; init; }

    [StringLength(300)]
    public string? AltText { get; init; }
}

/// <summary>Image file used to replace an existing image while preserving its display position.</summary>
public sealed class ReplaceImageForm
{
    /// <summary>The replacement image file.</summary>
    [Required]
    public required IFormFile File { get; init; }
}
