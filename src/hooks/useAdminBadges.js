import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ADMIN_BADGES_QUERY_KEY,
  awardUserBadge,
  getAllUserBadges,
  revokeUserBadge,
} from "../api/adminBadges.api";

export function normalizeAdminBadgesResponse(response) {
  const payload =
    response?.data && !Array.isArray(response.data)
      ? response.data
      : response;
  const badges = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.items)
        ? payload.items
        : Array.isArray(payload?.userBadges)
          ? payload.userBadges
          : [];
  return badges;
}

function upsertBadge(badges, updatedBadge) {
  const badgeId = updatedBadge?.userBadgeId;
  if (badgeId === null || badgeId === undefined) {
    throw new Error("The badge response is missing userBadgeId.");
  }
  const existingIndex = badges.findIndex(
    (badge) => String(badge.userBadgeId) === String(badgeId),
  );
  if (existingIndex < 0) return [updatedBadge, ...badges];
  return badges.map((badge, index) =>
    index === existingIndex ? { ...badge, ...updatedBadge } : badge,
  );
}

async function invalidateBadgeRelatedData(queryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ADMIN_BADGES_QUERY_KEY }),
    queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
    queryClient.invalidateQueries({ queryKey: ["users"] }),
    queryClient.invalidateQueries({ queryKey: ["profile"] }),
  ]);
}

export function useAdminBadges() {
  return useQuery({
    queryKey: ADMIN_BADGES_QUERY_KEY,
    queryFn: async ({ signal }) =>
      normalizeAdminBadgesResponse(await getAllUserBadges(signal)),
  });
}

export function useAwardUserBadge() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, badgeId }) => awardUserBadge(userId, badgeId),
    onSuccess: async (badge) => {
      queryClient.setQueryData(ADMIN_BADGES_QUERY_KEY, (current) =>
        upsertBadge(current || [], badge),
      );
      await invalidateBadgeRelatedData(queryClient);
    },
  });
}

export function useRevokeUserBadge() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userBadgeId }) => revokeUserBadge(userBadgeId),
    onSuccess: async (badge) => {
      queryClient.setQueryData(ADMIN_BADGES_QUERY_KEY, (current) =>
        upsertBadge(current || [], badge),
      );
      await invalidateBadgeRelatedData(queryClient);
    },
  });
}
