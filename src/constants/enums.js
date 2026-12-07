export const LessonStatus = Object.freeze({
  Pending: 1,
  Confirmed: 2,
  Completed: 3,
  Cancelled: 4,
  Disputed: 5,
});

export const ConnectRequestStatus = Object.freeze({
  Pending: 1,
  Accepted: 2,
  Rejected: 3,
  Cancelled: 4,
  Expired: 5,
  InProgress: 6,
  Completed: 7,
});

export const SkillRequestStatus = Object.freeze({
  Pending: 1,
  Approved: 2,
  Rejected: 3,
});

export const ExperienceLevel = Object.freeze({
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
  Expert: 4,
});

export const SkillType = Object.freeze({
  SEEK: 1,
  OFFER: 2,
});

export const TransactionType = Object.freeze({
  Purchase: 1,
  Hold: 2,
  Release: 3,
  LessonEarn: 4,
  AdminAdjustment: 5,
  SignupBonus: 6,
});

export const WarningType = Object.freeze({
  Spam: 1,
  InappropriateBehavior: 2,
  NoShow: 3,
  FakeInformation: 4,
  Other: 5,
});

export const DisputeStatus = Object.freeze({
  Open: 1,
  UnderReview: 2,
  Resolved: 3,
});

export const DisputeAIPriority = Object.freeze({
  Critical: "Critical",
  High: "High",
  Medium: "Medium",
  Low: "Low",
});

export function normalizeSkillRequestStatus(status) {
  return normalizeEnumStatus(status, SkillRequestStatus);
}

export function normalizeSkillType(type) {
  return normalizeEnumStatus(type, SkillType);
}

export function normalizeExperienceLevel(level) {
  return normalizeEnumStatus(level, ExperienceLevel);
}

function normalizeEnumStatus(value, enumValues, aliases = {}) {
  if (typeof value === "number" || /^\d+$/.test(String(value ?? "").trim())) {
    const numericValue = Number(value);
    return (
      Object.entries(enumValues).find(([, enumValue]) => enumValue === numericValue)?.[0] ??
      null
    );
  }

  const normalized = String(value ?? "")
    .trim()
    .replace(/[\s_-]/g, "")
    .toLowerCase();
  if (!normalized) return null;

  const matchedStatus = Object.keys(enumValues).find(
    (status) => status.toLowerCase() === normalized,
  );
  return matchedStatus ?? aliases[normalized] ?? null;
}

export function normalizeLessonStatus(status) {
  return normalizeEnumStatus(status, LessonStatus, {
    accepted: "Confirmed",
    upcoming: "Confirmed",
    inprogress: "Confirmed",
    awaitingcompletion: "Confirmed",
    needsconfirmation: "Confirmed",
    disputedorcancelled: "Disputed",
    disputedcancelled: "Disputed",
  });
}

export function normalizeConnectRequestStatus(status) {
  return normalizeEnumStatus(status, ConnectRequestStatus, {
    inprogress: "InProgress",
    closed: "Completed",
  });
}

export function normalizeTransactionType(type) {
  return normalizeEnumStatus(type, TransactionType);
}
