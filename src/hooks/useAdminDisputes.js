import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  ADMIN_DISPUTES_QUERY_KEY,
  getAdminDisputeDetails,
  getAdminDisputes,
  prioritizeAdminDisputes,
  resolveAdminDispute,
  updateAdminDisputeStatus,
} from "../api/adminDisputes.api";
import { translateServerMessage } from "../utils/translateServerMessage";

export const adminDisputeDetailsQueryKey = (disputeId) => [
  ...ADMIN_DISPUTES_QUERY_KEY,
  "detail",
  disputeId,
];

export function useAdminDisputes(filters = {}) {
  return useQuery({
    queryKey: [...ADMIN_DISPUTES_QUERY_KEY, filters],
    queryFn: ({ signal }) => getAdminDisputes(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAdminDisputeDetails(disputeId) {
  return useQuery({
    queryKey: adminDisputeDetailsQueryKey(disputeId),
    queryFn: ({ signal }) => getAdminDisputeDetails(disputeId, signal),
    enabled: Boolean(disputeId),
  });
}

function useAdminDisputeMutation(mutationFn, successKey, getDisputeId) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (variables) => {
      try {
        const data = await mutationFn(variables);
        return {
          data,
          feedbackMessage: t(successKey),
        };
      } catch (error) {
        throw new Error(translateServerMessage(error.message, true), {
          cause: error,
        });
      }
    },
    onSuccess: async (result, variables) => {
      const disputeId = getDisputeId(result.data, variables);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_DISPUTES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ["admin", "summary"] }),
        ...(disputeId
          ? [
              queryClient.invalidateQueries({
                queryKey: adminDisputeDetailsQueryKey(disputeId),
              }),
            ]
          : []),
      ]);
    },
  });
}

export function usePrioritizeAdminDisputes() {
  return useAdminDisputeMutation(
    prioritizeAdminDisputes,
    "adminDisputes.prioritySuccess",
    () => null,
  );
}

export function useUpdateAdminDisputeStatus() {
  return useAdminDisputeMutation(
    ({ disputeId, status }) => updateAdminDisputeStatus(disputeId, status),
    "adminDisputes.statusSuccess",
    (_data, variables) => variables.disputeId,
  );
}

export function useResolveAdminDispute() {
  return useAdminDisputeMutation(
    ({ disputeId, decision, teacherAmount }) =>
      resolveAdminDispute(disputeId, { decision, teacherAmount }),
    "adminDisputes.resolveSuccess",
    (_data, variables) => variables.disputeId,
  );
}
