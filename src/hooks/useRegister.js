import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { registerRequest } from "../api/auth.api";
import { useRegistration } from "./useRegistration";
import { useAuth } from "./useAuth";
import { syncPendingSkillRequests } from "../utils/syncPendingSkillRequests";

export function useRegister() {
  const { login } = useAuth();
  const {
    clearAccountData,
    pendingSkillRequests,
    setPendingSkillRequests,
    setSkillRequestSyncError,
  } = useRegistration();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registerRequest,
    onSuccess: async (data) => {
      if (data?.accessToken && data?.user) {
        queryClient.clear();
        login(data.user, data.accessToken);
        const { failedRequests, errors } =
          await syncPendingSkillRequests(pendingSkillRequests);
        setPendingSkillRequests(failedRequests);
        setSkillRequestSyncError(errors.join("\n"));
        clearAccountData();
        navigate(
          data.user?.IsAdmin || data.user?.isAdmin ? "/admin" : "/explore",
          { replace: true },
        );
      } else {
        clearAccountData();
        navigate("/login", { replace: true });
      }
    },
  });
}
