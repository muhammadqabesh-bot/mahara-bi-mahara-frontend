import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  addDisputeEvidence,
  getDisputeDetails,
  getMyDisputes,
  openLessonDispute,
} from "../api/disputes.api";
import { translateServerMessage } from "../utils/translateServerMessage";

export const MY_DISPUTES_QUERY_KEY = ["disputes", "me"];
export const disputeDetailsQueryKey = (disputeId) => [
  "disputes",
  "detail",
  disputeId,
];

export function useMyDisputes({ page = 1, limit = 10 } = {}) {
  return useQuery({
    queryKey: [...MY_DISPUTES_QUERY_KEY, { page, limit }],
    queryFn: ({ signal }) => getMyDisputes({ page, limit }, signal),
    placeholderData: keepPreviousData,
  });
}

export function useDisputeDetails(disputeId) {
  return useQuery({
    queryKey: disputeDetailsQueryKey(disputeId),
    queryFn: ({ signal }) => getDisputeDetails(disputeId, signal),
    enabled: Boolean(disputeId),
  });
}

function useDisputeMutation(mutationFn, getFeedback, getDisputeId) {
  const queryClient = useQueryClient();
  const invalidateDisputes = async (disputeId) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: MY_DISPUTES_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: ["lessons"] }),
      ...(disputeId
        ? [
            queryClient.invalidateQueries({
              queryKey: disputeDetailsQueryKey(disputeId),
            }),
          ]
        : []),
    ]);
  };

  return useMutation({
    mutationFn: async (variables) => {
      try {
        const response = await mutationFn(variables);
        const responseMessage = response?.message;
        return {
          ...response,
          feedbackMessage: responseMessage
            ? translateServerMessage(responseMessage, false)
            : getFeedback(),
        };
      } catch (error) {
        const translatedMessage = translateServerMessage(error.message, true);
        if (translatedMessage === error.message) throw error;
        throw new Error(translatedMessage, { cause: error });
      }
    },
    onSuccess: async (result, variables) => {
      const disputeId = getDisputeId(result, variables);
      await invalidateDisputes(disputeId);
    },
  });
}

export function useOpenLessonDispute() {
  const { t } = useTranslation();
  return useDisputeMutation(
    ({ lessonId, description }) =>
      openLessonDispute(lessonId, { description }),
    () => t("disputes.openSuccess"),
    (result) => result?.id,
  );
}

export function useAddDisputeEvidence() {
  const { t } = useTranslation();
  return useDisputeMutation(
    ({ disputeId, description, files }) =>
      addDisputeEvidence(disputeId, { description, files }),
    () => t("disputes.evidenceSuccess"),
    (_result, variables) => variables.disputeId,
  );
}
