import {
  CalendarDays,
  FileText,
  Flag,
  MapPin,
  Star,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Chip from "../ui/Chip";
import TeacherAvatar from "../ui/TeacherAvatar";
import { Confirmations, StatusBadge } from "./BookingStatus";
import {
  canConfirmLessonCompletion,
  formatLessonDate,
  formatMoney,
  getHoursRemaining,
  getRoleName,
  hasLessonReachedCompletion,
  STATUS_COPY,
} from "./bookingUtils";

const ACTION_BUTTON_CLASS =
  "inline-flex items-center justify-center gap-2 !min-h-[40px] !px-4 !py-2 !text-sm !font-medium !rounded-full whitespace-nowrap";
const SECONDARY_ACTION_BUTTON_CLASS =
  "inline-flex items-center justify-center gap-1.5 !min-h-[40px] !px-3 !py-2 !text-sm !font-medium !rounded-full whitespace-nowrap";

export default function LessonCard({
  booking,
  onDetails,
  onAction,
  onDispute,
  onReview,
  onCancelLesson,
  onReschedule,
  isActionPending = false,
  isReviewed = false,
}) {
  const { t, i18n } = useTranslation();
  const status = STATUS_COPY[booking.status] || STATUS_COPY.pending;
  const myConfirmation =
    booking.role === "teacher"
      ? booking.teacherConfirmed
      : booking.learnerConfirmed;
  const otherConfirmation =
    booking.role === "teacher"
      ? booking.learnerConfirmed
      : booking.teacherConfirmed;
  const canConfirmCompletion = canConfirmLessonCompletion(booking);
  const showConfirmations = hasLessonReachedCompletion(booking);

  return (
    <Card className="flex h-full flex-col p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="m-0 text-base font-extrabold text-primary-800">
              {booking.skillName}
            </h2>
            <Chip
              size="sm"
              tone={booking.role === "teacher" ? "primary" : "soft"}
              className="h-6 px-2 text-[0.6875rem]"
            >
              {getRoleName(booking.role, t)}
            </Chip>
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <TeacherAvatar
              src={booking.otherImage}
              name={booking.otherName}
              className="h-10 w-10 rounded-full object-cover"
            />
            <div className="min-w-0">
              <p className="m-0 text-xs text-neutral-500">
                {booking.role === "teacher" ? t("bookings.learner") : t("bookings.teacher")}
              </p>
              <p className="m-0 truncate text-sm font-bold text-neutral-800">
                {booking.otherName}
              </p>
            </div>
          </div>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="mt-4 grid gap-2 border-y border-neutral-100 py-3 text-sm text-neutral-600">
        <p className="m-0 flex items-start gap-2 leading-6">
          <CalendarDays
            size={16}
            className="mt-1 shrink-0 text-primary-600"
            aria-hidden="true"
          />
          <span>
            {formatLessonDate(booking.startsAt, i18n.language, t)} • {t("bookings.duration", { count: booking.durationHours })}
          </span>
        </p>
        {booking.location && (
          <p className="m-0 flex items-center gap-2 text-xs">
            <MapPin
              size={15}
              className="shrink-0 text-neutral-400"
              aria-hidden="true"
            />
            {booking.location}
          </p>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-primary-50/70 px-3.5 py-3">
        <div>
          <p className="m-0 text-xs text-neutral-500">{t("bookings.totalCost")}</p>
          <p className="mb-0 mt-1 text-base font-extrabold text-primary-800">
            {formatMoney(booking.totalPrice)}
          </p>
          <p className="mb-0 mt-0.5 text-[0.6875rem] text-neutral-500">
            {t("bookings.hourlyRate", { amount: formatMoney(booking.hourlyRate) })}
          </p>
        </div>
        <p className="m-0 max-w-36 text-left text-[0.6875rem] font-semibold leading-5 text-neutral-600">
          {t(
            booking.status === "pending" && booking.role === "teacher"
              ? "bookings.status.pendingTeacherDetail"
              : status.detailKey,
          )}
        </p>
      </div>

      {showConfirmations && (
        <div className="mt-3 space-y-2">
          <Confirmations booking={booking} />
          {booking.confirmationDeadline && (
            <p className="m-0 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
              {t("bookings.confirmationRemaining", { count: getHoursRemaining(booking.confirmationDeadline) })}
            </p>
          )}
          <p className="m-0 text-[0.6875rem] leading-5 text-neutral-500">
            {t("bookings.confirmationWarning")}
          </p>
        </div>
      )}

      {booking.status === "disputed_cancelled" && (
        <p className="mb-0 mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800">
          {t("bookings.amountFrozen")}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 lg:flex-nowrap">
        <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap">
          <Button
            type="button"
            variant="outline"
            size="hero"
            onClick={() => onDetails(booking)}
            className={ACTION_BUTTON_CLASS}
          >
            <FileText size={15} aria-hidden="true" />
            {t("bookings.lessonDetails")}
          </Button>
          {booking.status === "pending" && booking.role === "learner" && (
            <Button
              type="button"
              variant="primary"
              size="hero"
              disabled={isActionPending}
              onClick={() => onAction(booking)}
              className={ACTION_BUTTON_CLASS}
            >
              {t("bookings.acceptAndReserve")}
            </Button>
          )}
          {booking.status === "pending" && booking.role === "teacher" && (
            <Button
              type="button"
              variant="outline"
              size="hero"
              disabled={isActionPending}
              onClick={() => onReschedule(booking)}
              className={ACTION_BUTTON_CLASS}
            >
              {t("bookings.rescheduleLesson")}
            </Button>
          )}
          {showConfirmations &&
            (myConfirmation ? (
              <span className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700">
                {t(
                  otherConfirmation
                    ? "bookings.confirmed"
                    : "bookings.confirmedWaitingOther",
                )}
              </span>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="hero"
                disabled={!canConfirmCompletion || isActionPending}
                onClick={() => onAction(booking)}
                className={ACTION_BUTTON_CLASS}
              >
                {t("bookings.confirmLesson")}
              </Button>
            ))}
          {booking.status === "completed" &&
            (booking.review || booking.isReviewed || isReviewed ? (
              <Chip size="sm" tone="primary" className="whitespace-nowrap">
                {t("bookings.reviewed")}
              </Chip>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="hero"
                onClick={() => onReview(booking)}
                className={ACTION_BUTTON_CLASS}
              >
                <Star size={15} aria-hidden="true" />
                {t("bookings.reviewLesson")}
              </Button>
            ))}
        </div>
        <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap">
          {booking.status === "pending" && (
            <Button
              type="button"
              variant="ghostSoft"
              size="hero"
              disabled={isActionPending}
              onClick={() => onCancelLesson(booking)}
              className={`${SECONDARY_ACTION_BUTTON_CLASS} text-error`}
            >
              {t(
                booking.role === "teacher"
                  ? "bookings.cancelPendingTeacher"
                  : "bookings.cancelPendingLearner",
              )}
            </Button>
          )}
          {booking.status === "accepted" && (
            <Button
              type="button"
              variant="ghostSoft"
              size="hero"
              disabled={isActionPending}
              onClick={() => onCancelLesson(booking)}
              className={`${SECONDARY_ACTION_BUTTON_CLASS} text-error`}
            >
              {t("bookings.cancelLesson")}
            </Button>
          )}
          {(booking.status === "accepted" ||
            booking.status === "needs_confirmation") && (
            <Button
              type="button"
              variant="ghostSoft"
              size="hero"
              onClick={() => onDispute(booking)}
              className={`${SECONDARY_ACTION_BUTTON_CLASS} text-error`}
            >
              <Flag size={15} aria-hidden="true" />
              {t("bookings.openDispute")}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
