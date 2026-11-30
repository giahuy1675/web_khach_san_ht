import { ApiError, apiClient } from "@/shared/lib/apiClient";
import { authContent } from "@/config/auth";
import type { AuthSession, CustomerRegistrationInput } from "../types";

const authSessionKey = "river-hotel-auth-session";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function loginCustomer(email: string, password: string): Promise<AuthSession> {
  const payload = await apiClient.request("api/Users/login?useCookies=false", {
    method: "POST",
    body: { email, password },
  });

  if (
    !isRecord(payload)
    || typeof payload.accessToken !== "string"
    || typeof payload.tokenType !== "string"
    || typeof payload.expiresIn !== "number"
  ) {
    throw new ApiError("Phản hồi đăng nhập từ máy chủ không hợp lệ.", 502);
  }

  return {
    accessToken: payload.accessToken,
    tokenType: payload.tokenType,
    expiresIn: payload.expiresIn,
  };
}

export async function registerCustomer(input: CustomerRegistrationInput): Promise<void> {
  await apiClient.request("api/Users/register-customer", {
    method: "POST",
    body: input,
  });
}

export function saveAuthSession(session: AuthSession): void {
  window.sessionStorage.setItem(authSessionKey, JSON.stringify({
    ...session,
    expiresAt: Date.now() + session.expiresIn * 1000,
  }));
}

export function getAuthSessionToken(): string | null {
  const session = window.sessionStorage.getItem(authSessionKey);
  if (!session) return null;

  try {
    const parsed: unknown = JSON.parse(session);
    if (!isRecord(parsed) || typeof parsed.accessToken !== "string") {
      window.sessionStorage.removeItem(authSessionKey);
      return null;
    }

    if (typeof parsed.expiresAt !== "number" || parsed.expiresAt <= Date.now()) {
      window.sessionStorage.removeItem(authSessionKey);
      return null;
    }

    return parsed.accessToken;
  } catch {
    window.sessionStorage.removeItem(authSessionKey);
    return null;
  }
}

export function getAuthErrorMessage(error: unknown, action: "login" | "register"): string {
  if (!(error instanceof ApiError)) {
    return authContent.genericError;
  }

  if (error.status === 0 || error.status >= 500) {
    return authContent.apiUnavailable;
  }

  if (action === "login" && error.status === 401) {
    return authContent.loginError;
  }

  if (action === "register" && error.status === 400) {
    return authContent.registerError;
  }

  return error.message;
}
