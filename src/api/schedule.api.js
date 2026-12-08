import { apiClient } from "./apiClient";
import i18n from "../i18n";
import { translateServerMessage } from "../utils/translateServerMessage";

function unwrapResponse(response) {
  return response?.data ?? response;
}

function serverMessage(error) {
  const message = error?.data?.message ?? error?.message;
  return Array.isArray(message) ? message.join(" - ") : String(message ?? "");
}

function translateScheduleError(error) {
  if (error?.name === "AbortError") return error;

  const message = serverMessage(error);
  const normalized = message.toLowerCase();
  const translationKey = normalized.includes("invalid date range")
    ? "busySchedule.errors.invalidDateRange"
    : normalized.includes("not allowed to view this user's schedule")
      ? "busySchedule.errors.forbidden"
      : normalized.includes("user not found")
        ? "busySchedule.errors.userNotFound"
        : null;
  const translatedMessage = translationKey
    ? translateServerMessage(i18n.t(translationKey), true)
    : translateServerMessage(message, true);

  if (translatedMessage === error?.message) return error;

  const translatedError = new Error(translatedMessage);
  if (error?.status !== undefined) translatedError.status = error.status;
  if (error?.data !== undefined) translatedError.data = error.data;
  return translatedError;
}

export async function getUserBusySchedule({ userId, from, to }, signal) {
  const searchParams = new URLSearchParams({ from, to });
  let response;

  try {
    response = await apiClient(
      `/users/${encodeURIComponent(userId)}/busy-schedule?${searchParams.toString()}`,
      { signal },
    );
  } catch (error) {
    throw translateScheduleError(error);
  }

  const data = unwrapResponse(response);
  if (!data || typeof data !== "object" || !Array.isArray(data.busySlots)) {
    throw new Error("Invalid busy schedule response: busySlots must be an array.");
  }

  return data;
}
