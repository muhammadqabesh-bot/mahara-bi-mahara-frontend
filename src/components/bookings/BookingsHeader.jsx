import {
  BookOpen,
  CalendarDays,
  CreditCard,
  GraduationCap,
  Plus,
  Wallet,
} from "lucide-react";
import Button from "../ui/Button";
import { useTranslation } from "react-i18next";
import { BOOKING_STATUSES } from "./bookingUtils";
import { formatMoney } from "./bookingUtils";

export default function BookingsHeader({
  role,
  onRoleChange,
  activeStatus,
  onStatusChange,
  statusCounts,
  availableBalance,
  reservedBalance,
  onCreate,
  onViewSchedule,
}) {
  const { t } = useTranslation();
  return (
    <>
      <section className="relative w-full overflow-hidden rounded-2xl bg-primary-800 p-5 text-white sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-12 -top-20 h-56 w-56 rounded-full border-[1.5rem] border-white/5"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-1 mt-0 text-xs font-bold tracking-wide text-accent-300">
              {t("bookings.eyebrow")}
            </p>
            <h1 className="m-0 text-2xl font-extrabold sm:text-3xl">
              {t("bookings.title")}
            </h1>
            <p className="mb-0 mt-2 max-w-xl text-sm leading-6 text-white/75">
              {t("bookings.description")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3">
              <Wallet size={18} className="text-accent-300" aria-hidden="true" />
              <span>
                <span className="block text-[0.6875rem] text-white/65">
                  {t("bookings.availableBalance")}
                </span>
                <span className="block text-sm font-extrabold">
                  {formatMoney(availableBalance)}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3">
              <CreditCard
                size={18}
                className="text-accent-300"
                aria-hidden="true"
              />
              <span>
                <span className="block text-[0.6875rem] text-white/65">
                  {t("bookings.reservedBalance")}
                </span>
                <span className="block text-sm font-extrabold">
                  {formatMoney(reservedBalance)}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={t("bookings.chooseRole")}
          className="inline-flex rounded-xl border border-neutral-200 bg-white p-1"
        >
          {[
            ["learner", t("bookings.learnerTab"), GraduationCap],
            ["teacher", t("bookings.teacherTab"), BookOpen],
          ].map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={role === value}
              onClick={() => onRoleChange(value)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold transition-colors sm:px-5 ${
                role === value
                  ? "bg-primary-700 text-white"
                  : "text-neutral-600 hover:bg-primary-50"
              }`}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onViewSchedule}
          >
            <CalendarDays size={16} aria-hidden="true" />
            {t("bookings.viewSchedule")}
          </Button>
          {role === "teacher" && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onCreate}
            >
              <Plus size={17} aria-hidden="true" />
              {t("bookings.createLesson")}
            </Button>
          )}
        </div>
      </div>

      <div
        role="tablist"
        aria-label={t("bookings.filterStatus")}
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
      >
        {BOOKING_STATUSES.map((status) => {
          const active = activeStatus === status.id;
          return (
            <button
              key={status.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStatusChange(status.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors sm:text-sm ${
                active
                  ? "border-primary-700 bg-primary-700 text-white"
                  : "border-neutral-200 bg-white text-neutral-600 hover:border-primary-200 hover:bg-primary-50"
              }`}
            >
              {t(status.labelKey)}
              <span
                className={`grid min-w-5 place-items-center rounded-full px-1.5 py-0.5 text-[0.625rem] ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {statusCounts[status.countKey] || 0}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
