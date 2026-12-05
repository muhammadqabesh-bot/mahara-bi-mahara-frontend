import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ADMIN_SKILL_REQUESTS_QUERY_KEY,
  getAllSkillRequests,
  reviewSkillRequest,
} from "../api/adminSkillRequests.api";
import { ADMIN_SUMMARY_QUERY_KEY } from "../api/adminUsers.api";

export function normalizeAdminSkillRequestsResponse(response) {
  const payload = response?.data && !Array.isArray(response.data)
    ? response.data
    : response;
  const items = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload?.requests)
        ? payload.requests
        : [];
  const pagination = payload?.pagination ?? payload?.meta ?? {
    total: items.length,
    page: 1,
    limit: items.length,
    totalPages: items.length ? 1 : 0,
  };
  return { items, pagination };
}

export function useAdminSkillRequests(filters) {
  return useQuery({
    queryKey: [...ADMIN_SKILL_REQUESTS_QUERY_KEY, filters],
    queryFn: async ({ signal }) =>
      normalizeAdminSkillRequestsResponse(
        await getAllSkillRequests(filters, signal),
      ),
  });
}

export function useReviewAdminSkillRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => reviewSkillRequest(id, status),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ADMIN_SKILL_REQUESTS_QUERY_KEY,
        }),
        queryClient.invalidateQueries({
          queryKey: ["skills"],
        }),
        queryClient.invalidateQueries({
          queryKey: ADMIN_SUMMARY_QUERY_KEY,
        }),
      ]);
    },
  });
}
