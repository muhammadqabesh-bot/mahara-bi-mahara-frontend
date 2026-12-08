import { useTranslation } from "react-i18next";
import { Inbox, Send } from "lucide-react";
import Chip from "../ui/Chip";

const STATUS_TONES = {
  Pending: "text-amber-800",
  Accepted: "text-sky-800",
  InProgress: "text-violet-800",
  Rejected: "text-rose-800",
  Cancelled: "text-neutral-600",
  Expired: "text-neutral-600",
  Completed: "text-emerald-800",
};

const STATUS_FILTERS = [
  { value: "all", label: "requests.status.all", countKey: "all" },
  { value: "Pending", label: "requests.status.pending", countKey: "Pending" },
  { value: "Accepted", label: "requests.status.accepted", countKey: "Accepted" },
  {
    value: "InProgress",
    label: "requests.status.in_progress",
    countKey: "InProgress",
  },
  { value: "Rejected", label: "requests.status.rejected", countKey: "Rejected" },
  { value: "Cancelled", label: "requests.status.cancelled", countKey: "Cancelled" },
  { value: "Expired", label: "requests.status.expired", countKey: "Expired" },
  { value: "Completed", label: "requests.status.completed", countKey: "Completed" },
];

export default function RequestsHeader({
  direction,
  onDirectionChange,
  status,
  onStatusChange,
  counts,
}) {
  const { t } = useTranslation();

  return (
    <>
      <header className="relative w-full overflow-hidden rounded-2xl bg-primary-800 p-5 text-white sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-12 -top-20 h-56 w-56 rounded-full border-[1.25rem] border-white/5"
        />
        <div className="relative">
          <p className="mb-1 mt-0 text-xs font-bold tracking-wide text-accent-300">
            {t("requests.eyebrow")}
          </p>
          <h1 className="m-0 text-2xl font-extrabold sm:text-3xl">
            {t("requests.title")}
          </h1>
          <p className="mb-0 mt-2 max-w-2xl text-sm leading-6 text-white/75">
            {t("requests.description")}
          </p>
        </div>
      </header>

      <div
        role="tablist"
        aria-label={t("requests.directionTabs")}
        className="grid grid-cols-2 gap-2 rounded-2xl border border-neutral-200 bg-white p-2"
      >
        {[
          ["received", "requests.incoming", Inbox],
          ["sent", "requests.sent", Send],
        ].map(([value, key, Icon]) => {
          const selected = direction === value;
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onDirectionChange(value)}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 ${
                selected
                  ? "bg-primary-700 text-white"
                  : "text-neutral-600 hover:bg-primary-50"
              }`}
            >
              <Icon size={17} aria-hidden="true" />
              {t(key)}
              <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs">
                {counts.direction[value] || 0}
              </span>
            </button>
          );
        })}
      </div>

      <div
        role="group"
        aria-label={t("requests.statusFilter")}
        className="flex flex-wrap gap-2"
      >
        {STATUS_FILTERS.map(({ value, label, countKey }) => (
          <Chip
            key={value}
            size="sm"
            tone={status === value ? "primary" : "soft"}
            active={status === value}
            onClick={() => onStatusChange(value)}
            className={status !== value ? STATUS_TONES[value] || "" : ""}
          >
            {t(label)}
            <span className="ms-1.5 rounded-full bg-black/10 px-1.5 py-0.5 text-[0.625rem]">
              {counts.status[countKey] ?? 0}
            </span>
          </Chip>
        ))}
      </div>

      {status === "Completed" && (
        <p className="m-0 rounded-xl border border-primary-100 bg-primary-50 px-4 py-3 text-sm leading-6 text-primary-800">
          {t("requests.closedCycleNote")}
        </p>
      )}
    </>
  );
}
