// Common backend API link, e.g. http://localhost:5000 (from .env)
export const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Fetch data from the Express backend using a GET request.
 * The "/api" prefix is added automatically.
 * Usage: const data = await getData("/requests");
 */
export async function getData<T = unknown>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not defined in .env");
  }

  try {
    const response = await fetch(`${API_URL}/api${endpoint}`, {
      method: "GET",
      // Send the Better Auth session cookie to the Express backend
      credentials: "include",
      ...options,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      throw new Error(
        errorBody?.message || `Request failed with status ${response.status}`
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error(`GET ${endpoint} failed:`, error);
    throw error;
  }
}
