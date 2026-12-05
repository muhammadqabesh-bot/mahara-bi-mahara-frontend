import { apiClient } from "./apiClient";

export const ADMIN_USERS_QUERY_KEY = ["admin", "users"];
export const ADMIN_SUMMARY_QUERY_KEY = ["admin", "summary"];

const VALID_STATUSES = ["Active", "Suspended", "Banned"];

function positiveInteger(value, label) {
  const parsedValue = Number(value);
  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    throw new Error(`${label} must be a positive integer.`);
  }
  return parsedValue;
}

export async function getAdminUsers(
  { search, status, page = 1, pageSize = 10 } = {},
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

  if (typeof search === "string" && search.trim()) {
    const trimmedSearch = search.trim();
    if (trimmedSearch.length > 100) {
      throw new Error("Search cannot exceed 100 characters.");
    }
    searchParams.set("search", trimmedSearch);
  }
  if (status !== undefined && status !== null && status !== "") {
    if (!VALID_STATUSES.includes(status)) {
      throw new Error("Status must be Active, Suspended, or Banned.");
    }
    searchParams.set("status", status);
  }

  return apiClient(`/admin/users?${searchParams.toString()}`, { signal });
}

export async function getAdminSummary(signal) {
  return apiClient("/admin/users/summary", { signal });
}

export async function updateAdminUserStatus(userId, status) {
  const parsedUserId = positiveInteger(userId, "User ID");
  if (!VALID_STATUSES.includes(status)) {
    throw new Error("Status must be Active, Suspended, or Banned.");
  }
  return apiClient(
    `/admin/users/${encodeURIComponent(parsedUserId)}/status`,
    {
      method: "PATCH",
      body: { status },
    },
  );
}
