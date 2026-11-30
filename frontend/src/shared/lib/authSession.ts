type AuthSessionData = {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
};

const authSessionKey = "river-hotel-auth-session";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function saveAuthSession(session: AuthSessionData): void {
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

export function clearAuthSession(): void {
  window.sessionStorage.removeItem(authSessionKey);
}
