import { translateServerMessage } from "../utils/translateServerMessage";

const BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function getDashboardStats({ signal } = {}) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${BASE_URL}/wallet/dashboard`, {
    method: "GET",
    headers: {
      "ngrok-skip-browser-warning": "true",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal,
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(" - ")
      : data?.message || "تعذر تحميل إحصائيات المحفظة";
    throw new Error(translateServerMessage(message, true));
  }

  return data;
}

export const getDashboardData = getDashboardStats;
