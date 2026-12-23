const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Send a POST request with JSON data to the Express backend.
 * Usage: await postData("/donors", donorData);
 */
export async function postData<T = unknown>(
  endpoint: string,
  data: unknown
): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not defined in .env");
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      // Send the Better Auth session cookie to the Express backend
      credentials: "include",
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      throw new Error(
        errorBody?.message || `Request failed with status ${response.status}`
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error(`POST ${endpoint} failed:`, error);
    throw error;
  }
}
