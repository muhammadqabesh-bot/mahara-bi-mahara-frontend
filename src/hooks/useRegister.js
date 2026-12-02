import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { registerRequest } from "../api/auth.api";
import { useRegistration } from "./useRegistration";
import { useAuth } from "./useAuth";

export function useRegister() {
  const { login } = useAuth();
  const { clearAccountData } = useRegistration();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: registerRequest,
    onSuccess: (data) => {
      clearAccountData();
      if (data?.accessToken && data?.user) {
        login(data.user, data.accessToken);
        navigate(data.user?.IsAdmin ? "/admin/users" : "/explore", {
          replace: true,
        });
      } else {
        navigate("/login", { replace: true });
      }
    },
  });
}
