import { ExperienceLevel } from "../constants/enums";
import { translateServerMessage } from "../utils/translateServerMessage";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const SEARCH_TEACHERS_ENDPOINT = "/teachers";
const EXPERIENCE_LEVEL_VALUES = {
  BEGINNER: String(ExperienceLevel.Beginner),
  INTERMEDIATE: String(ExperienceLevel.Intermediate),
  ADVANCED: String(ExperienceLevel.Advanced),
  EXPERT: String(ExperienceLevel.Expert),
  مبتدئ: String(ExperienceLevel.Beginner),
  متوسط: String(ExperienceLevel.Intermediate),
  متقدم: String(ExperienceLevel.Advanced),
  خبير: String(ExperienceLevel.Expert),
};

function normalizeExperienceLevel(value) {
  if (value === "" || value === null || value === undefined) return value;
  const rawValue = String(value).trim();
  const mappedValue =
    EXPERIENCE_LEVEL_VALUES[rawValue.toUpperCase()] ||
    EXPERIENCE_LEVEL_VALUES[rawValue];
  const numericValue = Number(mappedValue ?? rawValue);

  if (!Number.isInteger(numericValue) || numericValue < 1 || numericValue > 4) {
    throw new Error("يجب أن يكون مستوى الخبرة إحدى القيم 1 أو 2 أو 3 أو 4");
  }

  return numericValue;
}

async function get(path, { params = {}, signal } = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, rawValue]) => {
    const value =
      key === "experienceLevel"
        ? normalizeExperienceLevel(rawValue)
        : rawValue;
    if (value !== "" && value !== null && value !== undefined) {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  const token = localStorage.getItem("token");
  const response = await fetch(
    `${API_BASE_URL}${path}${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: {
        "ngrok-skip-browser-warning": "true",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal,
    },
  );
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(" - ")
      : data?.message || "تعذر تحميل البيانات";
    throw new Error(translateServerMessage(message, true));
  }

  return data;
}

export function searchTeachers(filters = {}, signal) {
  return get(SEARCH_TEACHERS_ENDPOINT, { params: filters, signal }).then(
    (data) => {
      if (!Array.isArray(data?.teachers) || !data?.pagination) {
        throw new Error("استجابة البحث عن المدرّسين غير صالحة");
      }
      return data;
    },
  );
}

export function getDirectoryData(path, signal) {
  return get(path, { signal });
}

export function getTeacherById(teacherId, signal) {
  return get(`/teachers/${encodeURIComponent(teacherId)}`, { signal });
}

export function getTeacherReviews(teacherId, { page = 1, limit = 10 } = {}, signal) {
  return get(`/teachers/${encodeURIComponent(teacherId)}/reviews`, {
    params: { page, limit },
    signal,
  });
}
