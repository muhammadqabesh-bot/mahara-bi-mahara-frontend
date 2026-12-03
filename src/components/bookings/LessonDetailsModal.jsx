import { ArrowUpLeft, MapPin, Wallet } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import TeacherAvatar from "../ui/TeacherAvatar";
import { Confirmations, StatusBadge } from "./BookingStatus";
import {
  formatLessonDate,
  formatMoney,
  getHoursRemaining,
  getRoleName,
} from "./bookingUtils";

export default function LessonDetailsModal({
  booking,
  insufficientBalance,
  onClose,
  onTopUp,
  onAction,
  onDispute,
}) {
  const { t, i18n } = useTranslation();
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

  return (
    <Modal onClose={onClose} size="lg">
      <Modal.Header>{t("bookings.lessonDetailsTitle")}</Modal.Header>
      <Modal.Body>
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="m-0 text-xs font-semibold text-primary-600">
                {getRoleName(booking.role, t)}
              </p>
              <h3 className="mb-0 mt-1 text-xl font-extrabold text-primary-800">
                {booking.skillName}
              </h3>
            </div>
            <StatusBadge status={booking.status} />
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-neutral-50 p-3">
            <TeacherAvatar
              src={booking.otherImage}
              name={booking.otherName}
              className="h-12 w-12 rounded-full object-cover"
            />
            <div>
              <p className="m-0 text-xs text-neutral-500">
                {booking.role === "teacher" ? t("bookings.learner") : t("bookings.teacher")}
              </p>
              <p className="mb-0 mt-1 text-sm font-bold text-neutral-800">
                {booking.otherName}
              </p>
            </div>
          </div>
          <dl className="m-0 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-neutral-200 p-3">
              <dt className="text-xs text-neutral-500">{t("bookings.dateTime")}</dt>
              <dd className="mb-0 mt-1 text-sm font-semibold text-neutral-800">
                {formatLessonDate(booking.startsAt, i18n.language, t)}
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 p-3">
              <dt className="text-xs text-neutral-500">{t("bookings.durationLocation")}</dt>
              <dd className="mb-0 mt-1 flex items-center gap-1 text-sm font-semibold text-neutral-800">
                <MapPin size={14} aria-hidden="true" />
                {t("bookings.duration", { count: booking.durationHours })} • {booking.location}
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 p-3">
              <dt className="text-xs text-neutral-500">{t("bookings.priceSnapshot")}</dt>
              <dd className="mb-0 mt-1 text-sm font-extrabold text-primary-800">
                {formatMoney(booking.totalPrice)}
                <span className="mt-1 block text-xs font-medium text-neutral-500">
                  {t("bookings.hourlyRate", { amount: formatMoney(booking.hourlyRate) })}
                </span>
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 p-3">
              <dt className="text-xs text-neutral-500">{t("bookings.requestCreatedAt")}</dt>
              <dd className="mb-0 mt-1 text-sm font-semibold text-neutral-800">
                {formatLessonDate(booking.createdAt, i18n.language, t)}
              </dd>
            </div>
          </dl>
          {booking.notes && (
            <div className="rounded-xl border border-neutral-200 p-4">
              <h4 className="m-0 text-sm font-bold text-neutral-800">
                {t("bookings.lessonNotes")}
              </h4>
              <p className="mb-0 mt-2 text-sm leading-6 text-neutral-600">
                {booking.notes}
              </p>
            </div>
          )}
          {booking.status === "needs_confirmation" && (
            <div className="space-y-3">
              <Confirmations booking={booking} />
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                {t("bookings.confirmationRemaining", { count: getHoursRemaining(booking.confirmationDeadline) })}.
                <span className="mt-1 block text-xs leading-5">
                  {t("bookings.confirmationWarning")}
                </span>
              </div>
            </div>
          )}
          {booking.status === "disputed_cancelled" && booking.dispute && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
              <h4 className="m-0 text-sm font-bold text-rose-900">
                {booking.dispute.reason}
              </h4>
              <p className="mb-0 mt-2 text-sm leading-6 text-rose-800">
                {booking.dispute.description}
              </p>
              {booking.dispute.evidenceName && (
                <p className="mb-0 mt-2 text-xs text-rose-800">
                  {t("bookings.attachment", { name: booking.dispute.evidenceName })}
                </p>
              )}
            </div>
          )}
        </div>
      </Modal.Body>
      <Modal.Footer>
        {booking.status === "pending" && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => onAction(booking)}
          >
            {booking.role === "teacher"
              ? t("bookings.acceptLearnerRequest")
              : t("bookings.acceptAndReserve")}
          </Button>
        )}
        {booking.status === "needs_confirmation" &&
          !(booking.role === "teacher"
            ? booking.teacherConfirmed
            : booking.learnerConfirmed) && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onAction(booking)}
            >
              {t("bookings.confirmLesson")}
            </Button>
          )}
        {(booking.status === "accepted" ||
          booking.status === "needs_confirmation") && (
          <Button
            type="button"
            variant="ghostSoft"
            size="sm"
            onClick={() => onDispute(booking)}
            className="text-error"
          >
            {t("bookings.openDispute")}
          </Button>
        )}
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          {t("common.close")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
