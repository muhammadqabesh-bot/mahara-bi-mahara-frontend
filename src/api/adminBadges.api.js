import { apiClient } from "./apiClient";

export const ADMIN_BADGES_QUERY_KEY = ["admin", "badges"];
export const AVAILABLE_BADGES_QUERY_KEY = ["admin", "available-badges"];

function validatePositiveId(id, label) {
  const parsedId = Number(id);
  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new Error(`A valid ${label} is required.`);
  }
  return parsedId;
}

export async function getAllUserBadges(signal) {
  return apiClient("/user-badges", { signal });
}

export async function getAllBadges(signal) {
  const response = await apiClient("/badges", { signal });
  const badges = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response?.items)
        ? response.items
        : Array.isArray(response?.data?.items)
          ? response.data.items
          : null;
  if (!badges) {
    throw new Error("The badges response did not contain a badge list.");
  }
  return badges;
}

export async function awardUserBadge(userId, badgeId) {
  const parsedUserId = validatePositiveId(userId, "user ID");
  const parsedBadgeId = validatePositiveId(badgeId, "badge ID");
  return apiClient(`/user-badges/id/${encodeURIComponent(parsedUserId)}`, {
    method: "POST",
    body: { badgeId: parsedBadgeId },
  });
}

export async function revokeUserBadge(userBadgeId) {
  const parsedUserBadgeId = validatePositiveId(userBadgeId, "user badge ID");
  return apiClient(
    `/user-badges/id/${encodeURIComponent(parsedUserBadgeId)}/revoke`,
    { method: "PATCH" },
  );
}
