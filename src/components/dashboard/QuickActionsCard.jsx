import {
  BookOpenCheck,
  Compass,
  MessagesSquare,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const ACTIONS = [
  { key: "explore", to: "/explore/teachers-and-skills", icon: Compass, tone: "bg-sky-50 text-sky-700" },
  { key: "requests", to: "/requests", icon: MessagesSquare, tone: "bg-violet-50 text-violet-700" },
  { key: "skills", to: "/profile", icon: Sparkles, tone: "bg-amber-50 text-amber-700" },
  { key: "lessons", to: "/bookings", icon: BookOpenCheck, tone: "bg-emerald-50 text-emerald-700" },
];

export default function QuickActionsCard() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="dashboard-quick-actions">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-primary-500">
            {t("dashboard.quickActionsEyebrow")}
          </p>
          <h2
            id="dashboard-quick-actions"
            className="m-0 text-lg font-extrabold text-primary-900"
          >
            {t("dashboard.quickActionsTitle")}
          </h2>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {ACTIONS.map(({ key, to, icon: Icon, tone }) => (
          <Link
            key={key}
            to={to}
            className="group flex min-h-[8.25rem] flex-col justify-between rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary-100 hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary-600 sm:p-5"
          >
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
              <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span className="mt-4 flex items-center justify-between gap-2 text-sm font-extrabold text-neutral-800 group-hover:text-primary-800">
              <span>{t(`dashboard.quickActions.${key}`)}</span>
              <span aria-hidden="true" className="text-primary-500 transition-transform group-hover:-translate-x-1">
                {t("dashboard.arrow")}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
