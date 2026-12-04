import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createConnectRequest,
  getConnectRequestById,
  getMyConnectRequests,
  respondToConnectRequest,
} from "../api/requests.api";

const CONNECT_REQUESTS_QUERY_KEY = ["connect-requests"];

export function useMyConnectRequests(filters, options = {}) {
  return useQuery({
    queryKey: [...CONNECT_REQUESTS_QUERY_KEY, "me", filters],
    queryFn: ({ signal }) => getMyConnectRequests(filters, signal),
    enabled: options.enabled ?? true,
  });
}

export function useConnectRequest(id, direction) {
  return useQuery({
    queryKey: [...CONNECT_REQUESTS_QUERY_KEY, id],
    queryFn: ({ signal }) => getConnectRequestById(id, signal, direction),
    enabled: id !== null && id !== undefined && id !== "",
  });
}

function useConnectRequestMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: CONNECT_REQUESTS_QUERY_KEY,
        }),
        queryClient.invalidateQueries({
          queryKey: ["wallet", "dashboard"],
        }),
      ]);
    },
  });
}

export function useCreateConnectRequest() {
  return useConnectRequestMutation(createConnectRequest);
}

export function useRespondConnectRequest() {
  return useConnectRequestMutation(({ id, action }) =>
    respondToConnectRequest(id, action),
  );
}
