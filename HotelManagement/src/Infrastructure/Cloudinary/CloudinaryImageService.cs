using System.Globalization;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Domain.Enums;
using Microsoft.Extensions.Options;

namespace HotelManagement.Infrastructure.Cloudinary;

public sealed class CloudinaryImageService(
    HttpClient httpClient,
    IOptions<CloudinaryOptions> options) : ICloudinaryImageService
{
    private readonly CloudinaryOptions _options = options.Value;

    public async Task<CloudinaryImageUploadResult> UploadAsync(
        Stream image,
        string fileName,
        string contentType,
        ImageOwnerType ownerType,
        int? ownerId,
        CancellationToken cancellationToken)
    {
        EnsureConfigured();
        var folder = GetFolder(ownerType, ownerId);
        var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds()
            .ToString(CultureInfo.InvariantCulture);
        var signature = Sign(new SortedDictionary<string, string>(StringComparer.Ordinal)
        {
            ["folder"] = folder,
            ["timestamp"] = timestamp
        });

        using var form = new MultipartFormDataContent();
        form.Add(new StringContent(_options.ApiKey), "api_key");
        form.Add(new StringContent(timestamp), "timestamp");
        form.Add(new StringContent(folder), "folder");
        form.Add(new StringContent(signature), "signature");

        var imageContent = new StreamContent(image);
        imageContent.Headers.ContentType = new MediaTypeHeaderValue(contentType);
        form.Add(imageContent, "file", Path.GetFileName(fileName));

        using var response = await httpClient.PostAsync(
            $"https://api.cloudinary.com/v1_1/{Uri.EscapeDataString(_options.CloudName)}/image/upload",
            form,
            cancellationToken);

        var responseBody = await response.Content.ReadAsStringAsync(cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            throw new HttpRequestException(
                $"Cloudinary rejected the image upload ({(int)response.StatusCode}): {responseBody}",
                null,
                response.StatusCode);
        }

        using var json = JsonDocument.Parse(responseBody);
        var publicId = json.RootElement.GetProperty("public_id").GetString();
        var secureUrl = json.RootElement.GetProperty("secure_url").GetString();
        if (string.IsNullOrWhiteSpace(publicId) || string.IsNullOrWhiteSpace(secureUrl))
        {
            throw new InvalidOperationException("Cloudinary returned an incomplete image response.");
        }

        return new CloudinaryImageUploadResult(publicId, secureUrl);
    }

    public async Task DeleteAsync(string publicId, CancellationToken cancellationToken)
    {
        EnsureConfigured();
        var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds()
            .ToString(CultureInfo.InvariantCulture);
        var signature = Sign(new SortedDictionary<string, string>(StringComparer.Ordinal)
        {
            ["public_id"] = publicId,
            ["timestamp"] = timestamp
        });

        using var form = new MultipartFormDataContent();
        form.Add(new StringContent(_options.ApiKey), "api_key");
        form.Add(new StringContent(publicId), "public_id");
        form.Add(new StringContent(timestamp), "timestamp");
        form.Add(new StringContent(signature), "signature");

        using var response = await httpClient.PostAsync(
            $"https://api.cloudinary.com/v1_1/{Uri.EscapeDataString(_options.CloudName)}/image/destroy",
            form,
            cancellationToken);

        var responseBody = await response.Content.ReadAsStringAsync(cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            throw new HttpRequestException(
                $"Cloudinary rejected the image deletion ({(int)response.StatusCode}): {responseBody}",
                null,
                response.StatusCode);
        }

        using var json = JsonDocument.Parse(responseBody);
        var result = json.RootElement.GetProperty("result").GetString();
        if (result is not ("ok" or "not found"))
        {
            throw new InvalidOperationException($"Cloudinary did not delete the image: {result}.");
        }
    }

    private string Sign(SortedDictionary<string, string> parameters)
    {
        var serialized = string.Join(
            "&",
            parameters.Select(parameter => $"{parameter.Key}={parameter.Value}"));
        var bytes = Encoding.UTF8.GetBytes(serialized + _options.ApiSecret);
        return Convert.ToHexString(SHA1.HashData(bytes)).ToLowerInvariant();
    }

    private string GetFolder(ImageOwnerType ownerType, int? ownerId)
    {
        return ownerType switch
        {
            ImageOwnerType.HotelGallery when ownerId is null => "hotel/hotel-gallery",
            ImageOwnerType.RoomType when ownerId is > 0 => $"hotel/room-types/{ownerId.Value}",
            ImageOwnerType.Room when ownerId is > 0 => $"hotel/rooms/{ownerId.Value}",
            _ => throw new ArgumentException("The image owner type and ID are invalid.")
        };
    }

    private void EnsureConfigured()
    {
        if (string.IsNullOrWhiteSpace(_options.CloudName)
            || string.IsNullOrWhiteSpace(_options.ApiKey)
            || string.IsNullOrWhiteSpace(_options.ApiSecret))
        {
            throw new InvalidOperationException(
                "Cloudinary is not configured. Set Cloudinary:CloudName, Cloudinary:ApiKey, and Cloudinary:ApiSecret.");
        }
    }
}
