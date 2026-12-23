const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Fetch data from the Express backend using a GET request.
 * Usage: const donors = await getData("/donors");
 */
export async function getData<T = unknown>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not defined in .env");
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "GET",
      ...options,
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error(`GET ${endpoint} failed:`, error);
    throw error;
  }
}
