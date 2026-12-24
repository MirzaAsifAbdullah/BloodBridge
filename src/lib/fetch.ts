import { API_URL, apiRequest, type ApiRequestOptions } from "./api";

export { API_URL };

export type GetDataOptions = ApiRequestOptions;

export async function getData<T = unknown>(
  endpoint: string,
  options?: GetDataOptions
): Promise<T> {
  try {
    // Public GETs do not send a token unless the caller passes auth: true.
    return await apiRequest<T>(endpoint, {
      ...options,
      method: "GET",
    });
  } catch (error) {
    console.error(`GET ${endpoint} failed:`, error);
    throw error;
  }
}
