import { apiClient } from "./apiClient";

export const loginRequest = (data) =>
  apiClient("/auth/login", { method: "POST", body: data });

export const registerRequest = (data) =>
  apiClient("/auth/register", { method: "POST", body: data });

