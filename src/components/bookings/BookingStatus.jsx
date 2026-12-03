import { CheckCircle2, Clock3, Flag } from "lucide-react";
import { useTranslation } from "react-i18next";
import { STATUS_COPY } from "./bookingUtils";

export function StatusBadge({ status }) {
  const { t } = useTranslation();
  const config = STATUS_COPY[status] || STATUS_COPY.pending;
  const StatusIcon =
    status === "completed"
      ? CheckCircle2
      : status === "needs_confirmation"
        ? Clock3
        : status === "disputed_cancelled"
          ? Flag
          : null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${config.className}`}
    >
      {StatusIcon && <StatusIcon size={14} aria-hidden="true" />}
      {t(config.labelKey)}
    </span>
  );
}

export function Confirmations({ booking }) {
  const { t } = useTranslation();
  return (
    <div className="grid gap-2 rounded-xl bg-violet-50/70 p-3 text-xs sm:grid-cols-2">
      {[
        [t("bookings.teacherConfirmation"), booking.teacherConfirmed],
        [t("bookings.learnerConfirmation"), booking.learnerConfirmed],
      ].map(([label, confirmed]) => (
        <span
          key={label}
          className={`inline-flex items-center gap-1.5 font-semibold ${
            confirmed ? "text-emerald-800" : "text-neutral-600"
          }`}
        >
          {confirmed ? (
            <CheckCircle2 size={15} aria-hidden="true" />
          ) : (
            <Clock3 size={15} aria-hidden="true" />
          )}
          {label}: {confirmed ? t("bookings.confirmed") : t("bookings.waiting")}
        </span>
      ))}
    </div>
  );
}
