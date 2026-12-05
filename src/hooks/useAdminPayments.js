import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ADMIN_PAYMENTS_QUERY_KEY,
  createPayment,
  getAllPayments,
} from "../api/adminPayments.api";
import { ADMIN_SUMMARY_QUERY_KEY } from "../api/adminUsers.api";

export function normalizeAdminPaymentsResponse(response) {
  const payload =
    response?.data && !Array.isArray(response.data)
      ? response.data
      : response;
  const items = payload?.items;
  if (!Array.isArray(items)) {
    throw new Error("The payments response did not contain an items array.");
  }

  const totalCount = Number(payload.totalCount);
  const page = Number(payload.page);
  const limit = Number(payload.limit);
  if (
    !Number.isInteger(totalCount) ||
    totalCount < 0 ||
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1
  ) {
    throw new Error("The payments response contained invalid pagination data.");
  }

  return {
    items,
    totalCount,
    page,
    limit,
    totalPages: Math.ceil(totalCount / limit),
  };
}

export function useAdminPayments(filters) {
  return useQuery({
    queryKey: [...ADMIN_PAYMENTS_QUERY_KEY, filters],
    queryFn: async ({ signal }) =>
      normalizeAdminPaymentsResponse(await getAllPayments(filters, signal)),
  });
}

export function useCreateAdminPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPayment,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_PAYMENTS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ["wallet"] }),
        queryClient.invalidateQueries({ queryKey: ADMIN_SUMMARY_QUERY_KEY }),
      ]);
    },
  });
}
