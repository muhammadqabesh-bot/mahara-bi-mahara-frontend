import { createSkillRequest } from "../api/skills.api";
import { translateServerMessage } from "./translateServerMessage";

export async function syncPendingSkillRequests(requests) {
  const failedRequests = [];
  const errors = [];

  for (const request of requests) {
    try {
      await createSkillRequest(request);
    } catch (error) {
      failedRequests.push(request);
      errors.push(
        translateServerMessage(error?.message || "Skill request failed", true),
      );
    }
  }

  return { failedRequests, errors };
}
