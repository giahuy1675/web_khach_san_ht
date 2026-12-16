using System.Net.Http.Headers;
using System.Text.Json;
using System.Text.Json.Serialization;
using HotelManagement.Application.Common.Interfaces;

namespace HotelManagement.Infrastructure.KiotViet;

public sealed class KiotVietHotelClient : IKiotVietHotelClient
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    private readonly HttpClient _httpClient;

    public KiotVietHotelClient(HttpClient httpClient)
    {
        _httpClient = httpClient;
        _httpClient.Timeout = TimeSpan.FromSeconds(15);
    }

    public async Task<KiotVietConnectionTestResult> TestConnectionAsync(
        string baseUrl,
        string publicApiKey,
        CancellationToken cancellationToken)
    {
        var normalizedBaseUrl = baseUrl.Trim().TrimEnd('/');
        if (!Uri.TryCreate($"{normalizedBaseUrl}/public/branches", UriKind.Absolute, out var requestUri))
        {
            return new KiotVietConnectionTestResult(
                false,
                0,
                "Base URL không hợp lệ.",
                null,
                []);
        }

        using var request = new HttpRequestMessage(HttpMethod.Get, requestUri);
        request.Headers.Add("PublicApiKey", publicApiKey.Trim());
        request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));

        try
        {
            using var response = await _httpClient.SendAsync(request, cancellationToken);
            var rawBody = await response.Content.ReadAsStringAsync(cancellationToken);
            var statusCode = (int)response.StatusCode;

            if (!response.IsSuccessStatusCode)
            {
                var detail = string.IsNullOrWhiteSpace(rawBody)
                    ? response.ReasonPhrase ?? "Không rõ lỗi"
                    : rawBody.Length > 300 ? rawBody[..300] : rawBody;

                return new KiotVietConnectionTestResult(
                    false,
                    statusCode,
                    $"KiotViet trả về HTTP {statusCode}: {detail}",
                    null,
                    []);
            }

            var parsed = JsonSerializer.Deserialize<KiotVietBranchesEnvelope>(rawBody, JsonOptions);
            var branches = parsed?.Result?.Data?
                .Select(b => new KiotVietBranchDto(b.Id, b.Name ?? string.Empty, b.RetailerId, b.LocationName, b.IsActive))
                .ToList() ?? [];

            var retailerId = branches.FirstOrDefault()?.RetailerId;

            return new KiotVietConnectionTestResult(
                true,
                statusCode,
                $"Kết nối thành công ({branches.Count} chi nhánh).",
                retailerId,
                branches);
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            return new KiotVietConnectionTestResult(
                false,
                408,
                "Hết thời gian chờ phản hồi từ máy chủ KiotViet.",
                null,
                []);
        }
        catch (HttpRequestException ex)
        {
            return new KiotVietConnectionTestResult(
                false,
                0,
                $"Không thể kết nối tới KiotViet: {ex.Message}",
                null,
                []);
        }
        catch (JsonException)
        {
            return new KiotVietConnectionTestResult(
                false,
                200,
                "Kết nối được nhưng dữ liệu phản hồi từ KiotViet không đúng định dạng mong đợi.",
                null,
                []);
        }
    }

    private sealed class KiotVietBranchesEnvelope
    {
        [JsonPropertyName("result")]
        public KiotVietBranchesPage? Result { get; set; }
    }

    private sealed class KiotVietBranchesPage
    {
        [JsonPropertyName("total")]
        public int Total { get; set; }

        [JsonPropertyName("data")]
        public List<KiotVietBranchItem>? Data { get; set; }
    }

    private sealed class KiotVietBranchItem
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }

        [JsonPropertyName("name")]
        public string? Name { get; set; }

        [JsonPropertyName("retailerId")]
        public int RetailerId { get; set; }

        [JsonPropertyName("locationName")]
        public string? LocationName { get; set; }

        [JsonPropertyName("isActive")]
        public bool IsActive { get; set; }
    }
}
