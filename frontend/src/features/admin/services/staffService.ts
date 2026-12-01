import { ApiError, apiClient } from "@/shared/lib/apiClient";
import type { CreateStaffInput, ManagedStaffAccount } from "../types";

function isStaffAccount(value: unknown): value is ManagedStaffAccount {
  if (typeof value !== "object" || value === null) return false;

  const account = value as Record<string, unknown>;
  return (
    typeof account.userId === "string"
    && (typeof account.email === "string" || account.email === null)
    && typeof account.isLockedOut === "boolean"
  );
}

export async function getStaffAccounts(token: string): Promise<ManagedStaffAccount[]> {
  const payload = await apiClient.request("api/Users/staff", { token });

  if (!Array.isArray(payload) || !payload.every(isStaffAccount)) {
    throw new ApiError("API trả về danh sách nhân viên không đúng định dạng.", 502);
  }

  return payload;
}

export async function createStaffAccount(
  token: string,
  input: CreateStaffInput,
): Promise<ManagedStaffAccount> {
  const payload = await apiClient.request("api/Users/staff", {
    method: "POST",
    body: input,
    token,
  });

  if (!isStaffAccount(payload)) {
    throw new ApiError("API trả về tài khoản nhân viên không đúng định dạng.", 502);
  }

  return payload;
}
