import { WarningType } from "../constants/enums";
import { apiClient } from "./apiClient";

export const ADMIN_WARNINGS_QUERY_KEY = ["admin", "warnings"];

function positiveInteger(value, label) {
  const parsedValue = Number(value);
  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    throw new Error(`${label} must be a positive integer.`);
  }
  return parsedValue;
}

export async function getAdminWarnings(
  { page = 1, pageSize = 10 } = {},
  signal,
) {
  const parsedPage = positiveInteger(page, "Page");
  const parsedPageSize = positiveInteger(pageSize, "Page size");
  if (parsedPageSize > 100) {
    throw new Error("Page size cannot exceed 100.");
  }
  const searchParams = new URLSearchParams({
    page: String(parsedPage),
    pageSize: String(parsedPageSize),
  });
  return apiClient(`/admin/warnings?${searchParams.toString()}`, { signal });
}

export async function createUserWarning(userId, dto) {
  const parsedUserId = positiveInteger(userId, "User ID");
  const warningType = Number(dto.warningType);
  if (!Object.values(WarningType).includes(warningType)) {
    throw new Error("A valid warning type is required.");
  }
  if (typeof dto.reason !== "string" || !dto.reason.trim()) {
    throw new Error("A warning reason is required.");
  }
  const body = {
    warningType,
    reason: dto.reason.trim(),
    ...(typeof dto.notes === "string" &&
      dto.notes.trim() && { notes: dto.notes.trim() }),
  };
  return apiClient(
    `/users-warnings/${encodeURIComponent(parsedUserId)}/warnings`,
    {
      method: "POST",
      body,
    },
  );
}
