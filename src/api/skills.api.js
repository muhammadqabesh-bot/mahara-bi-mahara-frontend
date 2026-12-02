import { apiClient } from "./apiClient";

export function createSkillRequest(data) {
  return apiClient("/skill-requests", {
    method: "POST",
    body: data,
  });
}
