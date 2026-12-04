import { apiClient } from "./apiClient";
import {
  ConnectRequestStatus,
  normalizeConnectRequestStatus,
  normalizeLessonStatus,
} from "../constants/enums";

export const CONNECT_REQUESTS_ENDPOINT = "/connect-requests";
export const CONNECT_REQUEST_RESPOND_PATH = (id) =>
  `${CONNECT_REQUESTS_ENDPOINT}/${encodeURIComponent(id)}/respond`;

export const CONNECT_REQUEST_STATUSES = [
  ...Object.keys(ConnectRequestStatus),
];

export const CONNECT_REQUEST_STATUS_FILTERS = [
  "all",
  ...CONNECT_REQUEST_STATUSES,
];

const STATUS_DISPLAY_KEYS = {
  Pending: "pending",
  Accepted: "accepted",
  InProgress: "in_progress",
  Rejected: "rejected",
  Cancelled: "cancelled",
  Expired: "expired",
  Completed: "completed",
};

function unwrapResponse(response) {
  return response?.data ?? response;
}

function normalizeLinkedLesson(lesson, request) {
  const appointment = lesson?.appointment || {};
  const pricing = lesson?.pricing || {};
  const skill = lesson?.skill || {};
  const durationHours =
    Number(appointment.durationHours ?? lesson?.durationHours) || 0;
  const hourlyRate =
    Number(
      lesson?.hourlyRateSnapshot ??
        pricing.hourlyRate ??
        lesson?.hourlyRate ??
        request.hourlyRate,
    ) || 0;
  const lessonStatus = normalizeLessonStatus(lesson?.status) || "Pending";

  return {
    id: lesson?.id,
    skill: {
      id: skill.id ?? skill.skillId ?? lesson?.skillId ?? null,
      name: skill.name ?? skill.skillName ?? lesson?.skillName ?? "",
    },
    skillId: skill.id ?? skill.skillId ?? lesson?.skillId ?? null,
    skillName: skill.name ?? skill.skillName ?? lesson?.skillName ?? "",
    startsAt:
      appointment.lessonDate ?? lesson?.lessonDate ?? lesson?.startsAt ?? null,
    durationHours,
    hourlyRate,
    totalCost:
      Number(lesson?.totalCost ?? pricing.totalCost) ||
      durationHours * hourlyRate,
    learnerConfirmedAt: lesson?.learnerConfirmedAt ?? null,
    teacherConfirmedAt: lesson?.teacherConfirmedAt ?? null,
    status:
      lessonStatus === "Confirmed"
        ? "accepted"
        : lessonStatus === "Completed"
          ? "completed"
          : lessonStatus === "Cancelled"
            ? "cancelled"
            : lessonStatus === "Disputed"
              ? "disputed"
              : "pending",
  };
}

export function normalizeConnectRequest(request, direction) {
  const raw = request?.connectRequest ?? request?.request ?? request ?? {};
  const rawDirection =
    raw.direction ||
    (direction === "received" || direction === "incoming"
      ? "received"
      : direction === "sent"
        ? "sent"
        : "");
  const isReceived =
    String(rawDirection).toLowerCase() === "received" ||
    String(rawDirection).toLowerCase() === "incoming";
  const sender =
    raw.otherUser ??
    raw.requester ??
    raw.sender ??
    raw.fromUser ??
    raw.learner ??
    raw.createdBy ??
    raw.user ??
    {};
  const recipient =
    raw.teacher ??
    raw.recipient ??
    raw.toUser ??
    raw.teacherUser ??
    {};
  const other = raw.otherUser ?? (isReceived ? sender : recipient);
  const teacher = raw.teacher ?? {};
  const governorate =
    other.governorate?.name ??
    other.governorate?.Name ??
    other.governorateName ??
    other.Governorate?.Name ??
    (typeof other.governorate === "string" ? other.governorate : "");
  const linkedLessons = Array.isArray(raw.lessons)
    ? raw.lessons
    : Array.isArray(raw.linkedLessons)
      ? raw.linkedLessons
      : [];
  const skill =
    raw.skill ??
    raw.requestedSkill ??
    raw.lessons?.[0]?.skill ??
    {};
  const rawTeacherSkills = [
    ...(Array.isArray(teacher.offerSkills) ? teacher.offerSkills : []),
    ...(Array.isArray(teacher.skills) ? teacher.skills : []),
    ...(Array.isArray(teacher.userSkills) ? teacher.userSkills : []),
  ];
  const teacherSkills = rawTeacherSkills
    .filter((item) => {
      const type = String(item.skillType ?? item.type ?? "").toLowerCase();
      return !type || type === "offer" || type === "2";
    })
    .map((item) => ({
      id:
        item.skill?.id ??
        item.skill?.skillId ??
        item.skillId ??
        item.id ??
        item.SkillId ??
        null,
      name:
        item.skill?.name ??
        item.skillName ??
        item.skill?.skillName ??
        item.name ??
        "",
    }))
    .filter((item) => item.id !== null);
  const createdAt = raw.createdAt ?? raw.sentAt ?? raw.requestedAt ?? null;
  const status = normalizeConnectRequestStatus(raw.status) || "Pending";

  const normalized = {
    ...raw,
    id: raw.id ?? raw.connectRequestId,
    direction: isReceived ? "received" : "sent",
    status,
    statusKey: STATUS_DISPLAY_KEYS[status],
    message: raw.message ?? "",
    other: {
      id:
        other.id ??
        other.userId ??
        other.teacherUserId ??
        other.learnerUserId ??
        (isReceived ? raw.requesterUserId : raw.teacherUserId) ??
        "",
      fullName:
        other.fullName ??
        other.name ??
        other.FullName ??
        raw.otherFullName ??
        "",
      profileImage:
        other.profileImage ??
        other.profileImageUrl ??
        other.ProfileImage ??
        "",
      governorate,
    },
    skillId: skill.id ?? skill.skillId ?? raw.skillId ?? null,
    skillName:
      skill.name ??
      skill.skillName ??
      raw.skillName ??
      raw.requestedSkillName ??
      "",
    teacherSkills,
    hourlyRate:
      Number(
        raw.hourlyRate ??
          raw.pricing?.hourlyRate ??
          skill.hourlyRate ??
          skill.pricePerHour,
      ) || 0,
    createdAt,
    updatedAt:
      raw.updatedAt ?? raw.respondedAt ?? raw.lastUpdatedAt ?? createdAt,
    linkedLessons: linkedLessons.map((lesson) =>
      normalizeLinkedLesson(lesson, raw),
    ),
  };

  return normalized;
}

export async function createConnectRequest(payload) {
  const teacherUserId = Number(payload?.teacherUserId);
  if (!Number.isInteger(teacherUserId) || teacherUserId <= 0) {
    throw new Error("A valid teacher user ID is required.");
  }

  const body = { teacherUserId };
  if (typeof payload?.message === "string" && payload.message.trim()) {
    body.message = payload.message.trim().slice(0, 1000);
  }

  return unwrapResponse(
    await apiClient(CONNECT_REQUESTS_ENDPOINT, {
      method: "POST",
      body,
    }),
  );
}

export async function getMyConnectRequests(params = {}, signal) {
  const query = new URLSearchParams();
  const direction = params.direction;
  if (direction === "received" || direction === "sent") {
    query.set("direction", direction);
  }
  if (CONNECT_REQUEST_STATUSES.includes(params.status)) {
    query.set("status", params.status);
  }
  if (Number.isInteger(Number(params.page)) && Number(params.page) > 0) {
    query.set("page", String(Number(params.page)));
  }
  if (Number.isInteger(Number(params.limit)) && Number(params.limit) > 0) {
    query.set("limit", String(Number(params.limit)));
  }

  const queryString = query.toString();
  const rawResponse = await apiClient(
    `${CONNECT_REQUESTS_ENDPOINT}/me${queryString ? `?${queryString}` : ""}`,
    { signal },
  );
  const response =
    rawResponse?.data &&
    !Array.isArray(rawResponse.data) &&
    typeof rawResponse.data === "object"
      ? rawResponse.data
      : rawResponse;
  const items = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
      ? response.data
      : response?.items ?? response?.requests ?? response?.results;
  if (!Array.isArray(items)) {
    throw new Error("Invalid connect requests response: expected an items array.");
  }

  return {
    items: items.map((item) =>
      normalizeConnectRequest(item, params.direction),
    ),
    counts: response?.statusCounts ?? response?.counts ?? {},
    directionCounts: response?.directionCounts ?? {},
    pagination: response?.pagination ?? rawResponse?.pagination ?? {
      page: Number(params.page) || 1,
      limit: Number(params.limit) || 10,
      total: items.length,
      totalPages: 1,
    },
  };
}

export async function getConnectRequestById(id, signal, direction) {
  if (id === null || id === undefined || id === "") {
    throw new Error("A connect request ID is required.");
  }
  const rawResponse = await apiClient(
    `${CONNECT_REQUESTS_ENDPOINT}/id/${encodeURIComponent(id)}`,
    { signal },
  );
  const response =
    rawResponse?.data &&
    !Array.isArray(rawResponse.data) &&
    typeof rawResponse.data === "object"
      ? rawResponse.data
      : rawResponse;
  const request = response?.connectRequest ?? response?.request ?? response;
  return normalizeConnectRequest(request, request?.direction ?? direction);
}

export async function respondToConnectRequest(id, action) {
  if (id === null || id === undefined || id === "") {
    throw new Error("A connect request ID is required.");
  }
  if (!["Accept", "Reject", "Cancel"].includes(action)) {
    throw new Error("A valid connect request action is required.");
  }
  const response = unwrapResponse(
    await apiClient(CONNECT_REQUEST_RESPOND_PATH(id), {
      method: "PATCH",
      body: { action },
    }),
  );
  if (!response || typeof response !== "object") return response;

  return {
    ...response,
    ...(response.contacts && {
      contacts: {
        learner: Array.isArray(response.contacts.learner)
          ? response.contacts.learner
          : [],
        teacher: Array.isArray(response.contacts.teacher)
          ? response.contacts.teacher
          : [],
      },
    }),
  };
}
