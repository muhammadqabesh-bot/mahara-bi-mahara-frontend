import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Card from "../ui/Card";
import { useBusySchedule } from "../../hooks/useBusySchedule";
import { translateServerMessage } from "../../utils/translateServerMessage";

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getMonthRange(date) {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return { from: toDateKey(firstDay), to: toDateKey(lastDay) };
}

export default function BusyScheduleCalendar({ userId, title, className = "" }) {
  const { t, i18n } = useTranslation();
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const { from, to } = getMonthRange(month);
  const scheduleQuery = useBusySchedule({ userId, from, to });
  const busySlots = scheduleQuery.data?.busySlots;
  const slotsByDate = useMemo(() => {
    const groups = new Map();
    (busySlots ?? []).forEach((slot) => {
      const date = String(slot.date ?? "").slice(0, 10);
      if (!groups.has(date)) groups.set(date, []);
      groups.get(date).push(slot);
    });
    return groups;
  }, [busySlots]);

  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  const cells = [
    ...Array.from({ length: firstDay.getDay() }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const monthLabel = new Intl.DateTimeFormat(i18n.resolvedLanguage || i18n.language, {
    month: "long",
    year: "numeric",
  }).format(month);
  const weekdayLabels = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(i18n.resolvedLanguage || i18n.language, {
      weekday: "short",
    }).format(new Date(2023, 0, index + 1)),
  );
  const selectedKey = toDateKey(selectedDate);
  const selectedSlots = [...(slotsByDate.get(selectedKey) ?? [])].sort(
    (left, right) =>
      String(left.startTime ?? "").localeCompare(String(right.startTime ?? "")),
  );
  const todayKey = toDateKey(new Date());
  const isRightToLeft = i18n.dir() === "rtl";
  const PreviousIcon = isRightToLeft ? ChevronRight : ChevronLeft;
  const NextIcon = isRightToLeft ? ChevronLeft : ChevronRight;

  const changeMonth = (amount) => {
    const nextMonth = new Date(
      month.getFullYear(),
      month.getMonth() + amount,
      1,
    );
    setMonth(nextMonth);
    const today = new Date();
    setSelectedDate(
      today.getFullYear() === nextMonth.getFullYear() &&
        today.getMonth() === nextMonth.getMonth()
        ? today
        : nextMonth,
    );
  };

  return (
    <section
      aria-label={title || t("busySchedule.title")}
      className={`space-y-4 ${className}`}
      dir={i18n.dir()}
    >
      {title && (
        <h3 className="m-0 text-base font-extrabold text-primary-800">
          {title}
        </h3>
      )}

      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghostSoft"
            size="icon"
            aria-label={t("busySchedule.previousMonth")}
            onClick={() => changeMonth(-1)}
            className="h-9 w-9 rounded-full"
          >
            <PreviousIcon size={18} aria-hidden="true" />
          </Button>
          <div className="text-center">
            <p className="m-0 font-extrabold capitalize text-primary-800">
              {monthLabel}
            </p>
            <p className="m-0 mt-1 inline-flex items-center gap-1.5 text-xs text-neutral-500">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-rose-500"
              />
              {t("busySchedule.busy")}
            </p>
            {scheduleQuery.isFetching && (
              <p role="status" className="m-0 mt-1 text-xs text-neutral-500">
                {t("busySchedule.updating")}
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="ghostSoft"
            size="icon"
            aria-label={t("busySchedule.nextMonth")}
            onClick={() => changeMonth(1)}
            className="h-9 w-9 rounded-full"
          >
            <NextIcon size={18} aria-hidden="true" />
          </Button>
        </div>

        <div
          role="grid"
          aria-label={monthLabel}
          className="grid grid-cols-7 gap-1.5"
        >
          {weekdayLabels.map((weekday, index) => (
            <div
              key={`${weekday}-${index}`}
              role="columnheader"
              className="py-2 text-center text-xs font-bold text-neutral-500"
            >
              {weekday}
            </div>
          ))}
          {cells.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} role="gridcell" />;
            }
            const date = new Date(
              month.getFullYear(),
              month.getMonth(),
              day,
            );
            const dateKey = toDateKey(date);
            const isBusy = (slotsByDate.get(dateKey)?.length ?? 0) > 0;
            const isSelected = selectedKey === dateKey;
            const isToday = todayKey === dateKey;

            return (
              <div key={dateKey} role="gridcell" className="min-w-0">
                <button
                  type="button"
                  aria-label={t("busySchedule.selectDate", {
                    date: new Intl.DateTimeFormat(
                      i18n.resolvedLanguage || i18n.language,
                      { dateStyle: "full" },
                    ).format(date),
                    busy: isBusy ? `, ${t("busySchedule.busy")}` : "",
                  })}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDate(date)}
                  className={`relative flex min-h-10 w-full flex-col items-center justify-center rounded-xl text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 ${
                    isSelected
                      ? "bg-primary-700 text-white"
                      : isBusy
                        ? "bg-amber-50 text-amber-950 hover:bg-amber-100"
                        : "text-neutral-700 hover:bg-primary-50"
                  } ${isToday && !isSelected ? "ring-1 ring-primary-300" : ""}`}
                >
                  <span>{new Intl.NumberFormat(i18n.resolvedLanguage || i18n.language).format(day)}</span>
                  {isBusy && (
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-1 h-1 w-1 rounded-full ${
                        isSelected ? "bg-white" : "bg-rose-500"
                      }`}
                    />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      {!userId ? (
        <p role="alert" className="m-0 text-sm text-rose-800">
          {t("busySchedule.missingUser")}
        </p>
      ) : scheduleQuery.isPending ? (
        <p role="status" className="m-0 text-sm text-neutral-600">
          {t("busySchedule.loading")}
        </p>
      ) : scheduleQuery.isError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900"
        >
          <p className="m-0">
            {t("busySchedule.loadError", {
              message: translateServerMessage(scheduleQuery.error.message, true),
            })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => scheduleQuery.refetch()}
            className="mt-3"
          >
            {t("busySchedule.retry")}
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-neutral-200 bg-white p-4">
          <h4 className="m-0 text-sm font-bold text-primary-800">
            {new Intl.DateTimeFormat(i18n.resolvedLanguage || i18n.language, {
              dateStyle: "full",
            }).format(selectedDate)}
          </h4>
          {selectedSlots.length ? (
            <ul className="mb-0 mt-3 flex list-none flex-wrap gap-2 p-0">
              {selectedSlots.map((slot, index) => (
                <li
                  key={`${slot.startTime}-${slot.endTime}-${index}`}
                  className="rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950"
                >
                  {t("busySchedule.unavailable", {
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                  })}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-0 mt-2 text-sm leading-6 text-emerald-800">
              {t("busySchedule.availableDay")}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
