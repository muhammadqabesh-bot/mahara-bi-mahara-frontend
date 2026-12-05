import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ADMIN_SUMMARY_QUERY_KEY,
  ADMIN_USERS_QUERY_KEY,
  getAdminUsers,
  updateAdminUserStatus,
} from "../api/adminUsers.api";

export function normalizeAdminUsersResponse(response) {
  const payload =
    response?.data && !Array.isArray(response.data)
      ? response.data
      : response;
  if (!Array.isArray(payload?.data)) {
    throw new Error("The users response did not contain a data array.");
  }
  const page = Number(payload.page);
  const pageSize = Number(payload.pageSize);
  const total = Number(payload.total);
  const totalPages = Number(payload.totalPages);
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(pageSize) ||
    pageSize < 1 ||
    !Number.isInteger(total) ||
    total < 0 ||
    !Number.isInteger(totalPages) ||
    totalPages < 0
  ) {
    throw new Error("The users response contained invalid pagination data.");
  }
  return { data: payload.data, page, pageSize, total, totalPages };
}

export function useAdminUsers(filters) {
  return useQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, filters],
    queryFn: async ({ signal }) =>
      normalizeAdminUsersResponse(await getAdminUsers(filters, signal)),
  });
}

export function useUpdateAdminUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, status }) =>
      updateAdminUserStatus(userId, status),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_SUMMARY_QUERY_KEY }),
      ]);
    },
  });
}
