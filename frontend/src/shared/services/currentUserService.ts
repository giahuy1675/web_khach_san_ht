import { ApiError, apiClient } from "@/shared/lib/apiClient";

export type CurrentUser = {
  email: string;
  roles: string[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function getCurrentUser(token: string): Promise<CurrentUser> {
  const payload = await apiClient.request("api/Users/me", { token });

  if (
    !isRecord(payload)
    || typeof payload.email !== "string"
    || !Array.isArray(payload.roles)
  ) {
    throw new ApiError("Thông tin tài khoản từ máy chủ không hợp lệ.", 502);
  }

  const roles = payload.roles.filter(
    (role: unknown): role is string => typeof role === "string",
  );
  if (roles.length !== payload.roles.length) {
    throw new ApiError("Thông tin tài khoản từ máy chủ không hợp lệ.", 502);
  }

  return {
    email: payload.email,
    roles,
  };
}
