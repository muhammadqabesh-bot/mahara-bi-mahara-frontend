import { apiClient } from "./apiClient";
import { normalizeLessonStatus } from "../constants/enums";

export const LESSON_CATEGORIES = [
  "pending",
  "upcoming",
  "awaiting_completion",
  "completed",
  "disputed_or_cancelled",
];

const LESSON_ROLES = ["Learner", "Teacher"];

function unwrapResponse(response) {
  return response?.data ?? response;
}

export function normalizeLesson(lesson, currentRole) {
  const appointment = lesson?.appointment || {};
  const pricing = lesson?.pricing || {};
  const confirmations = lesson?.confirmations || {};
  const teacher = lesson?.teacher || {};
  const learner = lesson?.learner || {};
  const roleValue = lesson?.role || currentRole || "Learner";
  const role = String(roleValue).toLowerCase() === "teacher" ? "teacher" : "learner";
  const lessonStatus = normalizeLessonStatus(lesson?.status) || "Pending";
  const status =
    lessonStatus === "Pending"
      ? "pending"
      : lessonStatus === "Confirmed"
        ? "accepted"
        : lessonStatus === "Completed"
          ? "completed"
          : "disputed_cancelled";

  const otherParty = role === "teacher" ? learner : teacher;
  const lessonDate = appointment.lessonDate ?? lesson?.lessonDate ?? lesson?.startsAt;
  const hourlyRate = pricing.hourlyRate ?? lesson?.hourlyRate;
  const totalPrice =
    pricing.totalCost ??
    lesson?.totalCost ??
    lesson?.totalPrice ??
    (Number(hourlyRate) * Number(appointment.durationHours ?? lesson?.durationHours));

  return {
    ...lesson,
    id: lesson?.id,
    isReviewed: Boolean(
      lesson?.review ||
        lesson?.hasReview ||
        lesson?.reviewedAt ||
        (Array.isArray(lesson?.reviews) && lesson.reviews.length > 0),
    ),
    role,
    status,
    lessonStatus,
    skillId: lesson?.skill?.id ?? lesson?.skillId,
    skillName: lesson?.skill?.name ?? lesson?.skillName ?? "",
    otherName: otherParty?.fullName ?? otherParty?.name ?? lesson?.otherName ?? "",
    otherImage:
      otherParty?.profileImage ?? otherParty?.profileImageUrl ?? lesson?.otherImage ?? "",
    startsAt: lessonDate,
    durationHours: appointment.durationHours ?? lesson?.durationHours ?? 0,
    hourlyRate: Number(hourlyRate) || 0,
    totalPrice: Number(totalPrice) || 0,
    location: lesson?.location ?? "",
    notes: appointment.note ?? lesson?.note ?? lesson?.notes ?? "",
    createdAt: lesson?.createdAt,
    teacherConfirmed: Boolean(
      confirmations.teacherConfirmedAt ?? lesson?.teacherConfirmedAt,
    ),
    learnerConfirmed: Boolean(
      confirmations.learnerConfirmedAt ?? lesson?.learnerConfirmedAt,
    ),
    teacherConfirmedAt:
      confirmations.teacherConfirmedAt ?? lesson?.teacherConfirmedAt ?? null,
    learnerConfirmedAt:
      confirmations.learnerConfirmedAt ?? lesson?.learnerConfirmedAt ?? null,
    confirmationDeadline: lesson?.confirmationDeadline ?? null,
    canConfirmCompletion:
      lesson?.canConfirmCompletion === true ||
      lesson?.canConfirm === true ||
      confirmations.canConfirmCompletion === true ||
      lesson?.completion?.canConfirm === true,
  };
}

export async function getMyLessons(params, signal) {
  const query = new URLSearchParams();
  if (LESSON_ROLES.includes(params?.role)) query.set("role", params.role);
  if (LESSON_CATEGORIES.includes(params?.category)) {
    query.set("category", params.category);
  }
  if (Number.isInteger(Number(params?.page)) && Number(params.page) > 0) {
    query.set("page", String(Number(params.page)));
  }
  if (Number.isInteger(Number(params?.limit)) && Number(params.limit) > 0) {
    query.set("limit", String(Number(params.limit)));
  }

  const queryString = query.toString();
  const response = unwrapResponse(
    await apiClient(`/lessons/me${queryString ? `?${queryString}` : ""}`, {
      signal,
    }),
  );
  if (!Array.isArray(response?.items)) {
    throw new Error("Invalid lessons response: items must be an array.");
  }

  return {
    ...response,
    items: response.items.map((lesson) => normalizeLesson(lesson, params?.role)),
    counts: response.counts || {},
    pagination: response.pagination || {
      page: Number(params?.page) || 1,
      limit: Number(params?.limit) || 10,
      total: response.items.length,
      totalPages: 1,
    },
  };
}

export async function getLessonById(lessonId, signal) {
  const response = unwrapResponse(
    await apiClient(`/lessons/${encodeURIComponent(lessonId)}`, { signal }),
  );
  return normalizeLesson(response?.lesson ?? response);
}

export function createLesson(payload) {
  return apiClient("/lessons", {
    method: "POST",
    body: {
      connectRequestId: Number(payload.connectRequestId),
      skillId: Number(payload.skillId),
      lessonDate: payload.lessonDate,
      durationHours: Number(payload.durationHours),
    },
  });
}

export function acceptLesson(lessonId) {
  return apiClient(`/lessons/${encodeURIComponent(lessonId)}/accept`, {
    method: "PATCH",
  });
}

export function rescheduleLesson(lessonId, payload) {
  return apiClient(`/lessons/${encodeURIComponent(lessonId)}/reschedule`, {
    method: "PATCH",
    body: payload,
  });
}

export function cancelLesson(lessonId) {
  return apiClient(`/lessons/${encodeURIComponent(lessonId)}/cancel`, {
    method: "PATCH",
  });
}

export function confirmLessonCompletion(lessonId) {
  return apiClient(
    `/lessons/${encodeURIComponent(lessonId)}/confirm-completion`,
    { method: "PATCH" },
  );
}
