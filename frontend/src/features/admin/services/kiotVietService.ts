import { ApiError, apiClient } from "@/shared/lib/apiClient";
import type {
  CreateKiotVietIntegrationInput,
  KiotVietConnectionTestResult,
  KiotVietIntegration,
  KiotVietTestResponse,
  UpdateKiotVietIntegrationInput,
} from "../types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isKiotVietIntegration(value: unknown): value is KiotVietIntegration {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "number"
    && typeof value.connectionName === "string"
    && typeof value.retailer === "string"
    && typeof value.publicApiKeyMasked === "string"
    && typeof value.baseUrl === "string"
    && typeof value.isActive === "boolean"
  );
}

function isTestResult(value: unknown): value is KiotVietConnectionTestResult {
  if (!isRecord(value)) return false;

  return (
    typeof value.isSuccess === "boolean"
    && typeof value.statusCode === "number"
    && typeof value.message === "string"
    && Array.isArray(value.branches)
  );
}

export async function getKiotVietIntegrations(token: string): Promise<KiotVietIntegration[]> {
  const payload = await apiClient.request("api/KiotVietIntegrations", { token });

  if (!Array.isArray(payload) || !payload.every(isKiotVietIntegration)) {
    throw new ApiError("API trả về danh sách kết nối KiotViet không đúng định dạng.", 502);
  }

  return payload;
}

export async function createKiotVietIntegration(
  token: string,
  input: CreateKiotVietIntegrationInput,
): Promise<KiotVietIntegration> {
  const payload = await apiClient.request("api/KiotVietIntegrations", {
    method: "POST",
    body: input,
    token,
  });

  if (!isKiotVietIntegration(payload)) {
    throw new ApiError("API trả về cấu hình KiotViet không đúng định dạng.", 502);
  }

  return payload;
}

export async function updateKiotVietIntegration(
  token: string,
  id: number,
  input: UpdateKiotVietIntegrationInput,
): Promise<KiotVietIntegration> {
  const payload = await apiClient.request(`api/KiotVietIntegrations/${id}`, {
    method: "PUT",
    body: input,
    token,
  });

  if (!isKiotVietIntegration(payload)) {
    throw new ApiError("API trả về cấu hình KiotViet không đúng định dạng.", 502);
  }

  return payload;
}

export async function activateKiotVietIntegration(
  token: string,
  id: number,
): Promise<KiotVietIntegration> {
  const payload = await apiClient.request(`api/KiotVietIntegrations/${id}/activate`, {
    method: "POST",
    token,
  });

  if (!isKiotVietIntegration(payload)) {
    throw new ApiError("API trả về cấu hình KiotViet không đúng định dạng.", 502);
  }

  return payload;
}

export async function deleteKiotVietIntegration(token: string, id: number): Promise<void> {
  await apiClient.request(`api/KiotVietIntegrations/${id}`, {
    method: "DELETE",
    token,
  });
}

export async function testKiotVietIntegration(
  token: string,
  id: number,
): Promise<KiotVietTestResponse> {
  const payload = await apiClient.request(`api/KiotVietIntegrations/${id}/test`, {
    method: "POST",
    token,
  });

  if (!isRecord(payload) || !isTestResult(payload.result)) {
    throw new ApiError("API trả về kết quả kiểm tra KiotViet không đúng định dạng.", 502);
  }

  return {
    result: payload.result,
    config: isKiotVietIntegration(payload.config) ? payload.config : null,
  };
}

export async function testKiotVietCredentials(
  token: string,
  input: { baseUrl: string | null; publicApiKey: string },
): Promise<KiotVietConnectionTestResult> {
  const payload = await apiClient.request("api/KiotVietIntegrations/test-credentials", {
    method: "POST",
    body: input,
    token,
  });

  if (!isTestResult(payload)) {
    throw new ApiError("API trả về kết quả kiểm tra KiotViet không đúng định dạng.", 502);
  }

  return payload;
}
