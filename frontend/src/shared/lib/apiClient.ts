import type { ApiRequestOptions } from "@/shared/types/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly payload: unknown = null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function getApiErrorMessage(error: ApiError): string {
  if (!isRecord(error.payload)) return error.message;

  if (typeof error.payload.detail === "string" && error.payload.detail.length > 0) {
    return error.payload.detail;
  }

  const validationErrors = error.payload.errors;
  if (isRecord(validationErrors)) {
    const messages = Object.values(validationErrors)
      .filter((value): value is string[] =>
        Array.isArray(value) && value.every((item) => typeof item === "string"),
      )
      .flat();
    if (messages.length > 0) return messages.join(" ");
  }

  return typeof error.payload.title === "string" && error.payload.title.length > 0
    ? error.payload.title
    : error.message;
}

function getApiUrl(path: string): URL {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!baseUrl) {
    throw new ApiError("Chưa cấu hình NEXT_PUBLIC_API_BASE_URL.", 0);
  }

  const normalizedBaseUrl = `${baseUrl.replace(/\/+$/, "")}/`;
  return new URL(path.replace(/^\/+/, ""), normalizedBaseUrl);
}

export const apiClient = {
  async request(path: string, options: ApiRequestOptions = {}): Promise<unknown> {
    const headers = new Headers({
      Accept: "application/json",
    });

    if (
      options.body !== undefined
      && !(typeof FormData !== "undefined" && options.body instanceof FormData)
    ) {
      headers.set("Content-Type", "application/json");
    }

    if (options.token) {
      headers.set("Authorization", `Bearer ${options.token}`);
    }

    const url = getApiUrl(path);
    const body =
      options.body === undefined
        ? undefined
        : typeof FormData !== "undefined" && options.body instanceof FormData
          ? options.body
          : JSON.stringify(options.body);
    let response: Response;

    try {
      response = await fetch(url, {
        method: options.method ?? "GET",
        headers,
        body,
      });
    } catch (error) {
      if (error instanceof TypeError) {
        throw new ApiError("Không thể kết nối máy chủ API. Kiểm tra backend và cấu hình CORS.", 0);
      }

      throw error;
    }

    if (!response.ok) {
      const errorText = await response.text();
      let payload: unknown = null;
      if (errorText.length > 0) {
        try {
          payload = JSON.parse(errorText) as unknown;
        } catch (error) {
          if (error instanceof SyntaxError) {
            payload = errorText;
          } else {
            throw error;
          }
        }
      }

      throw new ApiError(
        `Yêu cầu API thất bại (${response.status} ${response.statusText}).`,
        response.status,
        payload,
      );
    }

    if (response.status === 204) {
      return null;
    }

    // Dữ liệu API là unknown; service của feature chịu trách nhiệm kiểm tra và ánh xạ DTO.
    const payload: unknown = await response.json();
    return payload;
  },
};
