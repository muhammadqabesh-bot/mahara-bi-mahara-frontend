import { apiClient } from "./apiClient";

export const ADMIN_SKILL_REQUESTS_QUERY_KEY = ["admin", "skill-requests"];

function validateId(id) {
  const parsedId = Number(id);
  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new Error("A valid skill request ID is required.");
  }
  return parsedId;
}

function validateReviewStatus(status) {
  const parsedStatus = Number(status);
  if (![2, 3].includes(parsedStatus)) {
    throw new Error("A valid skill request review status is required.");
  }
  return parsedStatus;
}

export async function getAllSkillRequests(params = {}, signal) {
  const searchParams = new URLSearchParams();
  const page = Number(params.page ?? 1);
  const limit = Number(params.limit ?? 10);
  if (!Number.isInteger(page) || page < 1) {
    throw new Error("Skill request page must be a positive integer.");
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("Skill request limit must be a positive integer.");
  }

  if (params.status !== undefined && params.status !== null && params.status !== "") {
    const status = Number(params.status);
    if (![1, 2, 3].includes(status)) {
      throw new Error("Skill request status must be 1, 2, or 3.");
    }
    searchParams.set("status", String(status));
  }
  searchParams.set("page", String(page));
  searchParams.set("limit", String(limit));

  return apiClient(`/skill-requests/all?${searchParams.toString()}`, {
    signal,
  });
}

export async function reviewSkillRequest(id, status) {
  const requestId = validateId(id);
  const reviewStatus = validateReviewStatus(status);
  return apiClient(
    `/skill-requests/status/${encodeURIComponent(requestId)}/review`,
    {
      method: "PATCH",
      body: { status: reviewStatus },
    },
  );
}
