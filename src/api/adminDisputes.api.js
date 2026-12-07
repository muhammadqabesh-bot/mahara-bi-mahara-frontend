import { apiClient } from "./apiClient";

export const ADMIN_DISPUTES_QUERY_KEY = ["admin", "disputes"];

export const DisputeAIPriority = Object.freeze({
  Critical: "Critical",
  High: "High",
  Medium: "Medium",
  Low: "Low",
});

const RESOLUTION_DECISIONS = ["Learner", "Teacher", "Shared"];

function positiveInteger(value, label) {
  const parsedValue = Number(value);
  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    throw new Error(`${label} must be a positive integer.`);
  }
  return parsedValue;
}

function unwrapResponse(response) {
  return response?.data ?? response;
}

export async function getAdminDisputes(params = {}, signal) {
  const page = positiveInteger(params.page ?? 1, "Page");
  const limit = positiveInteger(params.limit ?? 20, "Limit");
  const searchParams = new URLSearchParams();
  const optionalParams = [
    "AIPriority",
    "status",
    "lessonId",
    "teacherUserId",
    "learnerUserId",
    "fromDate",
    "toDate",
  ];

  for (const key of optionalParams) {
    const value = params[key];
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  searchParams.set("page", String(page));
  searchParams.set("limit", String(limit));

  const response = await apiClient(
    `/admin/disputes?${searchParams.toString()}`,
    { signal },
  );
  const data = unwrapResponse(response);
  if (!data || !Array.isArray(data.items)) {
    throw new Error("The admin disputes response did not contain an items array.");
  }

  return {
    ...data,
    items: data.items,
    totalCount: Number(data.totalCount) || 0,
    page: Number(data.page) || page,
    limit: Number(data.limit) || limit,
  };
}

export async function prioritizeAdminDisputes() {
  const response = await apiClient("/admin/disputes/prioritize", {
    method: "POST",
  });
  const data = unwrapResponse(response);
  if (!Array.isArray(data)) {
    throw new Error("The priority response did not contain a result list.");
  }
  return data;
}

export async function getAdminDisputeDetails(disputeId, signal) {
  const parsedDisputeId = positiveInteger(disputeId, "Dispute ID");
  const response = await apiClient(
    `/admin/disputes/${encodeURIComponent(parsedDisputeId)}`,
    { signal },
  );
  const data = unwrapResponse(response);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("The admin dispute details response is invalid.");
  }
  return data;
}

export async function updateAdminDisputeStatus(disputeId, status) {
  const parsedDisputeId = positiveInteger(disputeId, "Dispute ID");
  const parsedStatus = Number(status);
  if (!Number.isInteger(parsedStatus) || parsedStatus < 1 || parsedStatus > 5) {
    throw new Error("Dispute status must be an integer from 1 to 5.");
  }
  const response = await apiClient(
    `/admin/disputes/${encodeURIComponent(parsedDisputeId)}/status`,
    {
      method: "PATCH",
      body: { status: parsedStatus },
    },
  );
  return unwrapResponse(response);
}

export async function resolveAdminDispute(
  disputeId,
  { decision, teacherAmount } = {},
) {
  const parsedDisputeId = positiveInteger(disputeId, "Dispute ID");
  if (!RESOLUTION_DECISIONS.includes(decision)) {
    throw new Error("A valid dispute resolution decision is required.");
  }
  const body = { decision };
  if (decision === "Shared") {
    const parsedTeacherAmount = Number(teacherAmount);
    if (!Number.isFinite(parsedTeacherAmount) || parsedTeacherAmount <= 0) {
      throw new Error("Teacher settlement amount must be greater than zero.");
    }
    body.teacherAmount = parsedTeacherAmount;
  }

  const response = await apiClient(
    `/admin/disputes/${encodeURIComponent(parsedDisputeId)}/resolve`,
    {
      method: "PATCH",
      body,
    },
  );
  return unwrapResponse(response);
}
