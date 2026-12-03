using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using HotelManagement.Domain.Enums;
using HotelManagement.Infrastructure.Cloudinary;
using Microsoft.Extensions.Options;
using NUnit.Framework;

namespace HotelManagement.Application.UnitTests.Cloudinary;

public sealed class CloudinaryImageServiceTests
{
    [Test]
    public async Task UploadAsync_SignsServerSelectedFolderWithoutSendingSecret()
    {
        const string apiSecret = "test-api-secret";
        string? requestBody = null;
        var handler = new CapturingHandler(async (request, cancellationToken) =>
        {
            requestBody = await request.Content!.ReadAsStringAsync(cancellationToken);
            return new HttpResponseMessage(System.Net.HttpStatusCode.OK)
            {
                Content = new StringContent(
                    """{"public_id":"hotel/room-types/42/image","secure_url":"https://res.cloudinary.com/test-cloud/image/upload/image"}""")
            };
        });
        var service = new CloudinaryImageService(
            new HttpClient(handler),
            Options.Create(new CloudinaryOptions
            {
                CloudName = "test-cloud",
                ApiKey = "test-api-key",
                ApiSecret = apiSecret
            }));

        await using var image = new MemoryStream([1, 2, 3]);
        var uploaded = await service.UploadAsync(
            image,
            "room.jpg",
            "image/jpeg",
            ImageOwnerType.RoomType,
            42,
            CancellationToken.None);

        Assert.That(uploaded.PublicId, Is.EqualTo("hotel/room-types/42/image"));
        Assert.That(requestBody, Is.Not.Null);
        Assert.That(requestBody, Does.Contain("hotel/room-types/42"));
        Assert.That(requestBody, Does.Not.Contain(apiSecret));

        var timestamp = GetFormValue(requestBody!, "timestamp");
        var signature = GetFormValue(requestBody!, "signature");
        var signedText = $"folder=hotel/room-types/42&timestamp={timestamp}{apiSecret}";
        var expectedSignature = Convert.ToHexString(
            SHA1.HashData(Encoding.UTF8.GetBytes(signedText))).ToLowerInvariant();

        Assert.That(signature, Is.EqualTo(expectedSignature));
    }

    private static string GetFormValue(string body, string fieldName)
    {
        var match = Regex.Match(
            body,
            $"""name="?{Regex.Escape(fieldName)}"?\r\n\r\n([^\r\n]+)""");
        Assert.That(match.Success, Is.True, $"Multipart field '{fieldName}' was not found.");
        return match.Groups[1].Value;
    }

    private sealed class CapturingHandler(
        Func<HttpRequestMessage, CancellationToken, Task<HttpResponseMessage>> send) : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken) => send(request, cancellationToken);
    }
}
