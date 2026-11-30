import { getToken, removeToken } from "../utils/storage";

const BASE_URL = import.meta.env.VITE_API_URL;

export async function apiClient(path, { method = "GET", body } = {}) {
  const token = getToken();

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401 && token) {
    removeToken();
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "حدث خطأ");
  }

  return data;
}
