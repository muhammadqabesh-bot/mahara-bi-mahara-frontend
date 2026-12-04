export const STATUS_COPY = {
  pending: {
    labelKey: "bookings.status.pending",
    detailKey: "bookings.status.pendingDetail",
    className: "bg-amber-50 text-amber-800",
  },
  accepted: {
    labelKey: "bookings.status.accepted",
    detailKey: "bookings.status.acceptedDetail",
    className: "bg-sky-50 text-sky-800",
  },
  needs_confirmation: {
    labelKey: "bookings.status.needsConfirmation",
    detailKey: "bookings.status.needsConfirmationDetail",
    className: "bg-violet-50 text-violet-800",
  },
  completed: {
    labelKey: "bookings.status.completed",
    detailKey: "bookings.status.completedDetail",
    className: "bg-emerald-50 text-emerald-800",
  },
  disputed_cancelled: {
    labelKey: "bookings.status.disputedCancelled",
    detailKey: "bookings.status.disputedDetail",
    className: "bg-rose-50 text-rose-800",
  },
};

export const BOOKING_STATUSES = [
  { id: "pending", labelKey: "bookings.status.pending", countKey: "pending" },
  { id: "upcoming", labelKey: "bookings.status.accepted", countKey: "upcoming" },
  {
    id: "awaiting_completion",
    labelKey: "bookings.status.needsConfirmation",
    countKey: "awaitingCompletion",
  },
  {
    id: "completed",
    labelKey: "bookings.status.completed",
    countKey: "completed",
  },
  {
    id: "disputed_or_cancelled",
    labelKey: "bookings.status.disputedCancelled",
    countKey: "disputedOrCancelled",
  },
];

export const DISPUTE_REASONS = [
  "bookings.disputeReasons.noShow",
  "bookings.disputeReasons.incomplete",
  "bookings.disputeReasons.detailsIssue",
  "bookings.disputeReasons.other",
];

export const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("en-US")} SYP`;

export function formatLessonDate(value, language, t) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return t("bookings.dateUnknown");
  const locale = language === "en" ? "en-US" : "ar-SY";
  const day = date.toLocaleDateString(locale, { weekday: "long" });
  const dateLabel = date.toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
  });
  const time = date.toLocaleTimeString(locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${day} ${dateLabel} • ${time}`;
}

export function getHoursRemaining(deadline) {
  if (!deadline) return 0;
  return Math.max(
    0,
    Math.ceil((new Date(deadline).getTime() - Date.now()) / 3600000),
  );
}

export function getRoleName(role, t) {
  return role === "teacher"
    ? t("bookings.teacherRole")
    : t("bookings.learnerRole");
}

export function hasLessonReachedCompletion(booking) {
  if (
    booking.lessonStatus === "Confirmed" ||
    booking.status === "needs_confirmation"
  ) {
    return true;
  }
  if (booking.status !== "accepted") return false;
  if (booking.canConfirmCompletion === true) return true;

  const lessonTime = new Date(booking.startsAt).getTime();
  return Number.isFinite(lessonTime) && lessonTime <= Date.now();
}

export function canConfirmLessonCompletion(booking) {
  if (!hasLessonReachedCompletion(booking)) return false;
  return booking.role === "teacher"
    ? !booking.teacherConfirmed
    : !booking.learnerConfirmed;
}
