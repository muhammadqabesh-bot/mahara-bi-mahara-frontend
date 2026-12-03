const BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const CONNECTION_REQUEST_ENDPOINT = "/connection-requests";

export async function createConnectionRequest({ teacherId, skillId }) {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("يجب تسجيل الدخول قبل إرسال طلب التواصل.");
  }

  const payload = {
    teacherId: Number(teacherId),
    skillId: Number(skillId),
  };
  const response = await fetch(`${BASE_URL}${CONNECTION_REQUEST_ENDPOINT}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(" - ")
      : data?.message || "تعذر إرسال طلب التواصل. حاول مجدداً.";
    throw new Error(message);
  }

  return data;
}
