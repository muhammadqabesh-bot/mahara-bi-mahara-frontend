import { ArrowUpLeft, MapPin, Wallet } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import TeacherAvatar from "../ui/TeacherAvatar";
import { Confirmations, StatusBadge } from "./BookingStatus";
import { useLesson } from "../../hooks/useLessons";
import { translateServerMessage } from "../../utils/translateServerMessage";
import {
  canConfirmLessonCompletion,
  formatLessonDate,
  formatMoney,
  getHoursRemaining,
  getRoleName,
  hasLessonReachedCompletion,
} from "./bookingUtils";

export default function LessonDetailsModal({
  booking,
  insufficientBalance,
  onClose,
  onTopUp,
  onAction,
  onDispute,
  onCancelLesson,
  onReschedule,
  actionError,
  isActionPending = false,
}) {
  const { t, i18n } = useTranslation();
  const lessonQuery = useLesson(booking?.id);
  if (insufficientBalance) {
    const { cost, available, missing } = insufficientBalance;
    return (
      <Modal onClose={onClose} size="sm">
        <Modal.Header>{t("bookings.balanceInsufficient")}</Modal.Header>
        <Modal.Body>
          <div className="space-y-4">
            <p className="m-0 text-sm leading-6 text-neutral-600">
              {t("bookings.addBalanceToConfirm")}
            </p>
            <dl className="m-0 space-y-2 rounded-xl bg-rose-50 p-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-neutral-600">{t("bookings.lessonCost")}</dt>
                <dd className="m-0 font-bold text-neutral-800">{formatMoney(cost)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-neutral-600">{t("bookings.availableBalance")}</dt>
                <dd className="m-0 font-bold text-neutral-800">
                  {formatMoney(available)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-rose-200 pt-2">
                <dt className="font-bold text-rose-800">{t("bookings.missingAmount")}</dt>
                <dd className="m-0 font-extrabold text-rose-800">
                  {formatMoney(missing)}
                </dd>
              </div>
            </dl>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            {t("bookings.later")}
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={onTopUp}>
            <Wallet size={15} aria-hidden="true" />
            {t("bookings.topUpNow")}
            <ArrowUpLeft size={14} aria-hidden="true" />
          </Button>
        </Modal.Footer>
      </Modal>
    );
  }

  if (!booking) return null;
  const lesson = lessonQuery.data
    ? { ...booking, ...lessonQuery.data, role: booking.role }
    : booking;
  const showConfirmations = hasLessonReachedCompletion(lesson);
  const canConfirmCompletion = canConfirmLessonCompletion(lesson);
  const myConfirmation =
    lesson.role === "teacher"
      ? lesson.teacherConfirmed
      : lesson.learnerConfirmed;
  const otherConfirmation =
    lesson.role === "teacher"
      ? lesson.learnerConfirmed
      : lesson.teacherConfirmed;

  return (
    <Modal onClose={onClose} size="lg">
      <Modal.Header>{t("bookings.lessonDetailsTitle")}</Modal.Header>
      <Modal.Body>
        <div className="space-y-4">
          {lessonQuery.isError && (
            <p role="alert" className="m-0 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
              {t("bookings.detailsUnavailable", {
                message: translateServerMessage(
                  lessonQuery.error.message,
                  true,
                ),
              })}
            </p>
          )}
          {actionError && (
            <p role="alert" className="m-0 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-900">
              {actionError}
            </p>
          )}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="m-0 text-xs font-semibold text-primary-600">
                {getRoleName(lesson.role, t)}
              </p>
              <h3 className="mb-0 mt-1 text-xl font-extrabold text-primary-800">
                {lesson.skillName}
              </h3>
            </div>
            <StatusBadge status={lesson.status} />
          </div>
          {lesson.status === "pending" && (
            <p className="m-0 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-900">
              {t(
                lesson.role === "teacher"
                  ? "bookings.status.pendingTeacherDetail"
                  : "bookings.status.pendingDetail",
              )}
            </p>
          )}
          <div className="flex items-center gap-3 rounded-xl bg-neutral-50 p-3">
            <TeacherAvatar
              src={lesson.otherImage}
              name={lesson.otherName}
              className="h-12 w-12 rounded-full object-cover"
            />
            <div>
              <p className="m-0 text-xs text-neutral-500">
                {lesson.role === "teacher" ? t("bookings.learner") : t("bookings.teacher")}
              </p>
              <p className="mb-0 mt-1 text-sm font-bold text-neutral-800">
                {lesson.otherName}
              </p>
            </div>
          </div>
          <dl className="m-0 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-neutral-200 p-3">
              <dt className="text-xs text-neutral-500">{t("bookings.dateTime")}</dt>
              <dd className="mb-0 mt-1 text-sm font-semibold text-neutral-800">
                {formatLessonDate(lesson.startsAt, i18n.language, t)}
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 p-3">
              <dt className="text-xs text-neutral-500">{t("bookings.durationLocation")}</dt>
              <dd className="mb-0 mt-1 flex items-center gap-1 text-sm font-semibold text-neutral-800">
                {lesson.location && <MapPin size={14} aria-hidden="true" />}
                {t("bookings.duration", { count: lesson.durationHours })}
                {lesson.location && ` • ${lesson.location}`}
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 p-3">
              <dt className="text-xs text-neutral-500">{t("bookings.priceSnapshot")}</dt>
              <dd className="mb-0 mt-1 text-sm font-extrabold text-primary-800">
                {formatMoney(lesson.totalPrice)}
                <span className="mt-1 block text-xs font-medium text-neutral-500">
                  {t("bookings.hourlyRate", { amount: formatMoney(lesson.hourlyRate) })}
                </span>
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 p-3">
              <dt className="text-xs text-neutral-500">{t("bookings.requestCreatedAt")}</dt>
              <dd className="mb-0 mt-1 text-sm font-semibold text-neutral-800">
                {formatLessonDate(lesson.createdAt, i18n.language, t)}
              </dd>
            </div>
          </dl>
          {lesson.notes && (
            <div className="rounded-xl border border-neutral-200 p-4">
              <h4 className="m-0 text-sm font-bold text-neutral-800">
                {t("bookings.lessonNotes")}
              </h4>
              <p className="mb-0 mt-2 text-sm leading-6 text-neutral-600">
                {lesson.notes}
              </p>
            </div>
          )}
          {showConfirmations && (
            <div className="space-y-3">
              <Confirmations booking={lesson} />
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                {lesson.confirmationDeadline
                  ? `${t("bookings.confirmationRemaining", { count: getHoursRemaining(lesson.confirmationDeadline) })}.`
                  : t("bookings.awaitingConfirmation")}
                <span className="mt-1 block text-xs leading-5">
                  {t("bookings.confirmationWarning")}
                </span>
              </div>
            </div>
          )}
          {lesson.status === "disputed_cancelled" && lesson.dispute && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
              <h4 className="m-0 text-sm font-bold text-rose-900">
                {lesson.dispute.reason}
              </h4>
              <p className="mb-0 mt-2 text-sm leading-6 text-rose-800">
                {lesson.dispute.description}
              </p>
              {lesson.dispute.evidenceName && (
                <p className="mb-0 mt-2 text-xs text-rose-800">
                  {t("bookings.attachment", { name: lesson.dispute.evidenceName })}
                </p>
              )}
            </div>
          )}
        </div>
      </Modal.Body>
      <Modal.Footer>
        {lesson.status === "pending" && lesson.role === "learner" && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={isActionPending}
            onClick={() => onAction(lesson)}
          >
            {t("bookings.acceptAndReserve")}
          </Button>
        )}
        {showConfirmations && (
          <>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!canConfirmCompletion || isActionPending}
              onClick={() => onAction(lesson)}
            >
              {t("bookings.confirmLesson")}
            </Button>
            {myConfirmation && (
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                {t(
                  otherConfirmation
                    ? "bookings.confirmed"
                    : "bookings.confirmedWaitingOther",
                )}
              </span>
            )}
          </>
        )}
        {(lesson.status === "accepted" ||
          lesson.status === "needs_confirmation") && (
          <Button
            type="button"
            variant="ghostSoft"
            size="sm"
            disabled={isActionPending}
            onClick={() => onDispute(booking)}
            className="text-error"
          >
            {t("bookings.openDispute")}
          </Button>
        )}
        {(lesson.status === "accepted" ||
          (lesson.status === "pending" && lesson.role === "teacher")) && (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isActionPending}
              onClick={() => onReschedule(lesson)}
            >
              {t("bookings.rescheduleLesson")}
            </Button>
          </>
        )}
        {(lesson.status === "pending" || lesson.status === "accepted") && (
          <Button
            type="button"
            variant="ghostSoft"
            size="sm"
            disabled={isActionPending}
            onClick={() => onCancelLesson(lesson)}
            className="text-error"
          >
            {t(
              lesson.status === "pending"
                ? lesson.role === "teacher"
                  ? "bookings.cancelPendingTeacher"
                  : "bookings.cancelPendingLearner"
                : "bookings.cancelLesson",
            )}
          </Button>
        )}
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          {t("common.close")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
