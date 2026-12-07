import { apiClient } from "./apiClient";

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

export async function getMyDisputes({ page = 1, limit = 10 } = {}, signal) {
  const parsedPage = positiveInteger(page, "Page");
  const parsedLimit = positiveInteger(limit, "Limit");
  const searchParams = new URLSearchParams({
    page: String(parsedPage),
    limit: String(parsedLimit),
  });
  const response = await apiClient(`/disputes/me?${searchParams.toString()}`, {
    signal,
  });
  const data = unwrapResponse(response);

  if (!data || !Array.isArray(data.items)) {
    throw new Error("Invalid disputes response: items must be an array.");
  }

  return {
    ...data,
    items: data.items,
    totalCount: Number(data.totalCount) || 0,
    page: Number(data.page) || parsedPage,
    limit: Number(data.limit) || parsedLimit,
  };
}

export async function getDisputeDetails(disputeId, signal) {
  const parsedDisputeId = positiveInteger(disputeId, "Dispute ID");
  const response = await apiClient(
    `/disputes/${encodeURIComponent(parsedDisputeId)}`,
    { signal },
  );
  const data = unwrapResponse(response);

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid dispute details response.");
  }
  return data;
}

export async function openLessonDispute(lessonId, { description } = {}) {
  const parsedLessonId = positiveInteger(lessonId, "Lesson ID");
  const normalizedDescription =
    typeof description === "string" ? description.trim() : "";
  if (!normalizedDescription || normalizedDescription.length > 1000) {
    throw new Error("Dispute description must be between 1 and 1000 characters.");
  }

  const response = await apiClient(
    `/disputes/lessons/${encodeURIComponent(parsedLessonId)}`,
    {
      method: "POST",
      body: { description: normalizedDescription },
    },
  );
  return unwrapResponse(response);
}

export async function addDisputeEvidence(
  disputeId,
  { description, files = [] } = {},
) {
  const parsedDisputeId = positiveInteger(disputeId, "Dispute ID");
  const normalizedDescription =
    typeof description === "string" ? description.trim() : "";
  if (!normalizedDescription || normalizedDescription.length > 2000) {
    throw new Error("Evidence description must be between 1 and 2000 characters.");
  }
  if (!Array.isArray(files)) {
    throw new Error("Evidence files must be provided as a list.");
  }

  const formData = new FormData();
  formData.append("description", normalizedDescription);
  files.forEach((file) => formData.append("Files", file));

  const response = await apiClient(
    `/disputes/${encodeURIComponent(parsedDisputeId)}/evidence`,
    {
      method: "POST",
      body: formData,
    },
  );
  return unwrapResponse(response);
}
