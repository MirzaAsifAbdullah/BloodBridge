import { clearJwtToken, getJwtToken } from "./api-token";

export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type ApiRequestOptions = RequestInit & {
  auth?: boolean;
};

const getErrorMessage = async (response: Response) => {
  const errorBody = await response.json().catch(() => null);
  return (
    errorBody?.message || `Request failed with status ${response.status}`
  );
};

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not defined in .env");
  }

  const { auth = false, ...requestInit } = options;

  const send = async (forceRefresh: boolean) => {
    const token = auth ? await getJwtToken(forceRefresh) : null;
    const headers = new Headers(requestInit.headers);

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`${API_URL}/api${endpoint}`, {
      ...requestInit,
      headers,
      credentials: "omit",
    });

    return { response, tokenAttached: !!token };
  };

  const firstAttempt = await send(false);
  let response = firstAttempt.response;

  if (response.status === 401 && auth && firstAttempt.tokenAttached) {
    clearJwtToken();
    response = (await send(true)).response;
  }

  if (!response.ok) {
    throw new ApiError(await getErrorMessage(response), response.status);
  }

  return (await response.json()) as T;
}
