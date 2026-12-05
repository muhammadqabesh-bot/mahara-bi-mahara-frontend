import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ADMIN_WARNINGS_QUERY_KEY,
  createUserWarning,
  getAdminWarnings,
} from "../api/adminWarnings.api";
import { ADMIN_SUMMARY_QUERY_KEY } from "../api/adminUsers.api";

export function normalizeAdminWarningsResponse(response) {
  const payload =
    response?.data && !Array.isArray(response.data)
      ? response.data
      : response;
  const warnings = payload?.warnings;
  if (!Array.isArray(warnings?.data)) {
    throw new Error("The warnings response did not contain a warnings data array.");
  }
  if (!Array.isArray(payload.frequentWarningsUsers)) {
    throw new Error(
      "The warnings response did not contain frequentWarningsUsers.",
    );
  }
  const page = Number(warnings.page);
  const pageSize = Number(warnings.pageSize);
  const total = Number(warnings.total);
  const totalPages = Number(warnings.totalPages);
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
    throw new Error("The warnings response contained invalid pagination data.");
  }

  return {
    warnings: { ...warnings, page, pageSize, total, totalPages },
    frequentWarningsUsers: payload.frequentWarningsUsers,
  };
}

export function useAdminWarnings({ page = 1, pageSize = 10 } = {}) {
  return useQuery({
    queryKey: [...ADMIN_WARNINGS_QUERY_KEY, { page, pageSize }],
    queryFn: async ({ signal }) =>
      normalizeAdminWarningsResponse(
        await getAdminWarnings({ page, pageSize }, signal),
      ),
  });
}

export function useCreateUserWarning() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, dto }) => createUserWarning(userId, dto),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_WARNINGS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
        queryClient.invalidateQueries({ queryKey: ADMIN_SUMMARY_QUERY_KEY }),
      ]);
    },
  });
}
