import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { loginRequest } from "../api/auth.api";
import { useAuth } from "./useAuth";

export function useLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginRequest,
    onSuccess: (data) => {
      queryClient.clear();
      login(data.user, data.accessToken);
      navigate(
        data.user?.IsAdmin || data.user?.isAdmin ? "/admin" : "/explore",
        { replace: true },
      );
    },
  });
}
