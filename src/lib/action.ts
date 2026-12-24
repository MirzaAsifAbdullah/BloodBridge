import { apiRequest } from "./api";

/**
 * Send a POST request with JSON data to the Express backend.
 * The "/api" prefix is added automatically and the JWT Bearer token is attached.
 * Usage: await postData("/requests", requestData);
 */
export async function postData<T = unknown>(
  endpoint: string,
  data: unknown
): Promise<T> {
  try {
    return await apiRequest<T>(endpoint, {
      method: "POST",
      auth: true,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  } catch (error) {
    console.error(`POST ${endpoint} failed:`, error);
    throw error;
  }
}

/**
 * Send a DELETE request to the Express backend.
 * The "/api" prefix is added automatically and the JWT Bearer token is attached.
 * Usage: await deleteData("/requests/123");
 */
export async function deleteData<T = unknown>(endpoint: string): Promise<T> {
  try {
    return await apiRequest<T>(endpoint, {
      method: "DELETE",
      auth: true,
    });
  } catch (error) {
    console.error(`DELETE ${endpoint} failed:`, error);
    throw error;
  }
}

/**
 * Send a PATCH request with JSON data to the Express backend.
 * The "/api" prefix is added automatically and the JWT Bearer token is attached.
 * Usage: await patchData("/users/123/status", { status: "blocked" });
 */
export async function patchData<T = unknown>(
  endpoint: string,
  data: unknown
): Promise<T> {
  try {
    return await apiRequest<T>(endpoint, {
      method: "PATCH",
      auth: true,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  } catch (error) {
    console.error(`PATCH ${endpoint} failed:`, error);
    throw error;
  }
}
