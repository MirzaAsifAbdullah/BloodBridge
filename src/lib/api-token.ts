import { authClient } from "./auth-client";

type CachedToken = {
  token: string;
  expiresAt: number;
};

const REFRESH_BUFFER_MS = 30_000;

// Kept in memory only. The token can always be requested again from Better Auth
// while the user has a valid session, so localStorage is not needed.
let cachedToken: CachedToken | null = null;
let refreshPromise: Promise<string | null> | null = null;

const getTokenExpiry = (token: string): number => {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return 0;

    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const payload = JSON.parse(atob(padded)) as { exp?: number };

    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
};

const requestNewToken = async (): Promise<string | null> => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) return null;

        cachedToken = {
          token: data.token,
          expiresAt: getTokenExpiry(data.token),
        };

        return data.token;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
};

export const clearJwtToken = () => {
  cachedToken = null;
};

// Returns a valid Better Auth JWT, or null when the user is not signed in.
export const getJwtToken = async (
  forceRefresh = false
): Promise<string | null> => {
  if (forceRefresh) {
    cachedToken = null;
  } else if (
    cachedToken &&
    cachedToken.expiresAt - REFRESH_BUFFER_MS > Date.now()
  ) {
    return cachedToken.token;
  }

  return requestNewToken();
};
