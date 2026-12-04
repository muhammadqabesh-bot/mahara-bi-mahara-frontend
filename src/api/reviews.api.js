import { apiClient } from "./apiClient";

export function createLessonReview(lessonId, payload) {
  const rating = Number(payload?.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Rating must be an integer from 1 to 5.");
  }

  const comment =
    typeof payload?.comment === "string" ? payload.comment.trim() : "";
  if (comment.length > 1000) {
    throw new Error("Review comment must be 1000 characters or fewer.");
  }

  return apiClient(`/reviews/${encodeURIComponent(lessonId)}`, {
    method: "POST",
    body: {
      rating,
      ...(comment ? { comment } : {}),
    },
  });
}
