import { API_URL } from "./fetch";

/**
 * Send a POST request with JSON data to the Express backend.
 * The "/api" prefix is added automatically.
 * Usage: await postData("/requests", requestData);
 */
export async function postData<T = unknown>(
  endpoint: string,
  data: unknown
): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not defined in .env");
  }

  try {
    const response = await fetch(`${API_URL}/api${endpoint}`, {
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

/**
 * Send a DELETE request to the Express backend.
 * The "/api" prefix is added automatically.
 * Usage: await deleteData("/requests/123");
 */
export async function deleteData<T = unknown>(endpoint: string): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not defined in .env");
  }

  try {
    const response = await fetch(`${API_URL}/api${endpoint}`, {
      method: "DELETE",
      // Send the Better Auth session cookie to the Express backend
      credentials: "include",
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      throw new Error(
        errorBody?.message || `Request failed with status ${response.status}`
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error(`DELETE ${endpoint} failed:`, error);
    throw error;
  }
}

/**
 * Send a PATCH request with JSON data to the Express backend.
 * The "/api" prefix is added automatically.
 * Usage: await patchData("/users/123/status", { status: "blocked" });
 */
export async function patchData<T = unknown>(
  endpoint: string,
  data: unknown
): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not defined in .env");
  }

  try {
    const response = await fetch(`${API_URL}/api${endpoint}`, {
      method: "PATCH",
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
    console.error(`PATCH ${endpoint} failed:`, error);
    throw error;
  }
}
