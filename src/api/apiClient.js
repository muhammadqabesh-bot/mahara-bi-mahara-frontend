import { getToken, removeToken } from "../utils/storage";
import { translateServerMessage } from "../utils/translateServerMessage";

const BASE_URL = import.meta.env.VITE_API_URL;

export async function apiClient(path, { method = "GET", body, signal } = {}) {
  const token = getToken();
  const isFormData = body instanceof FormData;

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(!isFormData && { "Content-Type": "application/json" }),
      "ngrok-skip-browser-warning": "true",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    signal,
  });

  if (response.status === 401 && token) {
    removeToken();
    window.location.href = "/login";
    throw new Error(translateServerMessage("Unauthorized", true));
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage = Array.isArray(data?.message)
      ? data.message.join(" - ")
      : data?.message || "حدث خطأ غير متوقع";
    const error = new Error(translateServerMessage(errorMessage, true));
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}