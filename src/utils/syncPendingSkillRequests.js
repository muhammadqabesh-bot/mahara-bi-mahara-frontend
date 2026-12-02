import { createSkillRequest } from "../api/skills.api";

export async function syncPendingSkillRequests(requests) {
  const failedRequests = [];
  const errors = [];

  for (const request of requests) {
    try {
      await createSkillRequest(request);
    } catch (error) {
      failedRequests.push(request);
      errors.push(error?.message || "Skill request failed");
    }
  }

  return { failedRequests, errors };
}
