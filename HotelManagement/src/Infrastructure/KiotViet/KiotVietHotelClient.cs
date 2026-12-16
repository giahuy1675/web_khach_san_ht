using System.Net.Http.Headers;
using System.Text;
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

    private static readonly JsonSerializerOptions CamelCaseJsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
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
        var (ok, statusCode, rawBody, errorMessage) = await SendRequestAsync(
            HttpMethod.Get,
            baseUrl,
            "public/branches",
            publicApiKey,
            null,
            cancellationToken);

        if (!ok)
        {
            return new KiotVietConnectionTestResult(false, statusCode, errorMessage, null, []);
        }

        try
        {
            var parsed = JsonSerializer.Deserialize<KiotVietPageEnvelope<KiotVietBranchItem>>(rawBody, JsonOptions);
            var branches = parsed?.Result?.Data?
                .Select(b => new KiotVietBranchDto(b.Id, b.Name ?? string.Empty, b.RetailerId, b.LocationName, b.IsActive))
                .ToList() ?? [];

            return new KiotVietConnectionTestResult(
                true,
                statusCode,
                $"Kết nối thành công ({branches.Count} chi nhánh).",
                branches.FirstOrDefault()?.RetailerId,
                branches);
        }
        catch (JsonException)
        {
            return new KiotVietConnectionTestResult(
                false,
                statusCode,
                "Kết nối được nhưng dữ liệu phản hồi từ KiotViet không đúng định dạng mong đợi.",
                null,
                []);
        }
    }

    public async Task<KiotVietRoomClassesResult> GetRoomClassesAsync(
        string baseUrl,
        string publicApiKey,
        DateOnly startDate,
        DateOnly endDate,
        CancellationToken cancellationToken)
    {
        var relativePath = $"public/room-class?startDate={startDate:yyyy-MM-dd}&endDate={endDate:yyyy-MM-dd}&pageSize=100";
        var (ok, _, rawBody, errorMessage) = await SendRequestAsync(
            HttpMethod.Get,
            baseUrl,
            relativePath,
            publicApiKey,
            null,
            cancellationToken);

        if (!ok)
        {
            return new KiotVietRoomClassesResult(false, errorMessage, []);
        }

        try
        {
            var parsed = JsonSerializer.Deserialize<KiotVietPageEnvelope<KiotVietRoomClassItem>>(rawBody, JsonOptions);
            var roomClasses = parsed?.Result?.Data?
                .Select(r => new KiotVietRoomClassDto(
                    r.Id,
                    r.BranchId,
                    r.Code ?? string.Empty,
                    r.Name ?? string.Empty,
                    r.PricePerNight,
                    r.Version > 0 ? r.Version : 1,
                    r.TotalAvailableRoom))
                .ToList() ?? [];

            return new KiotVietRoomClassesResult(
                true,
                $"Đã tải {roomClasses.Count} hạng phòng từ KiotViet.",
                roomClasses);
        }
        catch (JsonException)
        {
            return new KiotVietRoomClassesResult(
                false,
                "Không thể đọc danh sách hạng phòng trả về từ KiotViet.",
                []);
        }
    }

    public async Task<KiotVietCreateOrderResult> CreateOrderAsync(
        string baseUrl,
        string publicApiKey,
        KiotVietCreateOrderRequest request,
        CancellationToken cancellationToken)
    {
        var jsonPayload = JsonSerializer.Serialize(request, CamelCaseJsonOptions);
        var (ok, statusCode, rawBody, errorMessage) = await SendRequestAsync(
            HttpMethod.Post,
            baseUrl,
            "public/order",
            publicApiKey,
            jsonPayload,
            cancellationToken);

        if (!ok)
        {
            return new KiotVietCreateOrderResult(false, statusCode, errorMessage, null, null);
        }

        try
        {
            using var doc = JsonDocument.Parse(rawBody);
            var root = doc.RootElement;
            var payload = root.TryGetProperty("result", out var resultElement) && resultElement.ValueKind == JsonValueKind.Object
                ? resultElement
                : root;

            var uuid = payload.TryGetProperty("uuid", out var uuidProp) ? uuidProp.GetString() : null;
            var code = payload.TryGetProperty("code", out var codeProp) ? codeProp.GetString() : null;

            return new KiotVietCreateOrderResult(
                true,
                statusCode,
                string.IsNullOrWhiteSpace(code) ? "Đã đẩy đặt phòng sang KiotViet." : $"Đã tạo đặt phòng {code} trên KiotViet.",
                uuid,
                code);
        }
        catch (JsonException)
        {
            return new KiotVietCreateOrderResult(true, statusCode, "Đã đẩy đặt phòng sang KiotViet.", null, null);
        }
    }

    private async Task<(bool Ok, int StatusCode, string RawBody, string ErrorMessage)> SendRequestAsync(
        HttpMethod method,
        string baseUrl,
        string relativePath,
        string publicApiKey,
        string? jsonBody,
        CancellationToken cancellationToken)
    {
        var normalizedBaseUrl = baseUrl.Trim().TrimEnd('/');
        if (!Uri.TryCreate($"{normalizedBaseUrl}/{relativePath.TrimStart('/')}", UriKind.Absolute, out var requestUri))
        {
            return (false, 0, string.Empty, "Base URL không hợp lệ.");
        }

        using var request = new HttpRequestMessage(method, requestUri);
        request.Headers.Add("PublicApiKey", publicApiKey.Trim());
        request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));

        if (jsonBody is not null)
        {
            request.Content = new StringContent(jsonBody, Encoding.UTF8, "application/json");
        }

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

                return (false, statusCode, rawBody, $"KiotViet trả về HTTP {statusCode}: {detail}");
            }

            return (true, statusCode, rawBody, string.Empty);
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            return (false, 408, string.Empty, "Hết thời gian chờ phản hồi từ máy chủ KiotViet.");
        }
        catch (HttpRequestException ex)
        {
            return (false, 0, string.Empty, $"Không thể kết nối tới KiotViet: {ex.Message}");
        }
    }

    private sealed class KiotVietPageEnvelope<TItem>
    {
        [JsonPropertyName("result")]
        public KiotVietPageData<TItem>? Result { get; set; }
    }

    private sealed class KiotVietPageData<TItem>
    {
        [JsonPropertyName("data")]
        public List<TItem>? Data { get; set; }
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

    private sealed class KiotVietRoomClassItem
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }

        [JsonPropertyName("branchId")]
        public int BranchId { get; set; }

        [JsonPropertyName("code")]
        public string? Code { get; set; }

        [JsonPropertyName("name")]
        public string? Name { get; set; }

        [JsonPropertyName("pricePerNight")]
        public decimal PricePerNight { get; set; }

        [JsonPropertyName("version")]
        public int Version { get; set; }

        [JsonPropertyName("totalAvailableRoom")]
        public int TotalAvailableRoom { get; set; }
    }
}
