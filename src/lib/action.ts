import { apiRequest } from "./api";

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
