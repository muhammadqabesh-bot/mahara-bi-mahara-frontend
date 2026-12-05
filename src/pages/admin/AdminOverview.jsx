import {
  BadgeCheck,
  CreditCard,
  Languages,
  ShieldAlert,
  UsersRound,
  CircleAlert,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getAdminSummary, ADMIN_SUMMARY_QUERY_KEY } from "../../api/adminUsers.api";
import { AdminStatCard } from "../../components/admin/AdminUI";
import Card from "../../components/ui/Card";
import { translateServerMessage } from "../../utils/translateServerMessage";

const SECTION_CARDS = [
  { key: "payments", path: "payments", icon: CreditCard, tone: "amber" },
  { key: "users", path: "users", icon: UsersRound, tone: "violet" },
  { key: "skillRequests", path: "skill-requests", icon: Languages, tone: "sky" },
  { key: "warnings", path: "warnings", icon: ShieldAlert, tone: "rose" },
  { key: "badges", path: "badges", icon: BadgeCheck, tone: "emerald" },
];

export default function AdminOverview() {
  const { t, i18n } = useTranslation();
  const summaryQuery = useQuery({
    queryKey: ADMIN_SUMMARY_QUERY_KEY,
    queryFn: async ({ signal }) => {
      const summary = await getAdminSummary(signal);
      const fields = [
        "usersCount",
        "purchaseOperationsCount",
        "pendingSkillRequestsCount",
        "warningsCount",
      ];
      if (
        !summary ||
        fields.some(
          (field) =>
            !Number.isFinite(Number(summary[field])) || Number(summary[field]) < 0,
        )
      ) {
        throw new Error("The admin summary response is invalid.");
      }
      return summary;
    },
  });
  const summary = summaryQuery.data;
  const stats = [
    {
      label: t("admin.overview.stats.users"),
      value: summary?.usersCount ?? 0,
      note: summaryQuery.isError
        ? t("admin.overview.statsUnavailable")
        : undefined,
      icon: UsersRound,
      tone: "violet",
    },
    {
      label: t("admin.overview.stats.completedPayments"),
      value: summary?.purchaseOperationsCount ?? 0,
      note: summaryQuery.isError
        ? t("admin.overview.statsUnavailable")
        : undefined,
      icon: CreditCard,
      tone: "amber",
    },
    {
      label: t("admin.overview.stats.pendingSkills"),
      value: summary?.pendingSkillRequestsCount ?? 0,
      note: summaryQuery.isError
        ? t("admin.overview.statsUnavailable")
        : undefined,
      icon: Languages,
      tone: "sky",
    },
    {
      label: t("admin.overview.stats.warnings"),
      value: summary?.warningsCount ?? 0,
      note: summaryQuery.isError
        ? t("admin.overview.statsUnavailable")
        : undefined,
      icon: ShieldAlert,
      tone: "rose",
    },
  ];

  return (
    <main
      dir={i18n.dir()}
      className="mx-auto w-full max-w-[1500px] space-y-7 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
    >
      <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-grad-royal px-5 py-6 text-white shadow-[0_18px_50px_-28px_rgba(51,21,81,0.8)] sm:px-8 sm:py-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-24 -top-32 -z-10 h-80 w-80 rounded-full border-[34px] border-white/[0.07]"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-accent-300">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
              {t("admin.overview.eyebrow")}
            </p>
            <h2 className="m-0 text-2xl font-extrabold sm:text-3xl">
              {t("admin.overview.welcome")}
            </h2>
            <p className="mb-0 mt-2 text-sm leading-6 text-white/70">
              {t("admin.overview.description")}
            </p>
          </div>
          <div className="inline-flex w-fit items-center rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-xs font-bold text-white/85">
            {summaryQuery.isPending
              ? t("admin.overview.loadingStats")
              : summaryQuery.isError
                ? t("admin.overview.statsErrorShort")
                : t("admin.overview.statsReady")}
          </div>
        </div>
      </section>

      <section
        aria-label={t("admin.overview.statsLabel")}
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryQuery.isPending ? (
          <div
            role="status"
            aria-label={t("admin.overview.loadingStats")}
            className="contents"
          >
            {stats.map((stat) => (
              <Card
                key={stat.label}
                className="min-w-0 animate-pulse border-neutral-100 p-4 shadow-sm sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="h-4 w-2/5 rounded bg-neutral-100" />
                  <span className="h-9 w-9 rounded-xl bg-primary-50" />
                </div>
                <span className="mt-3 block h-8 w-1/3 rounded bg-neutral-100" />
                <span className="mt-2 block h-3 w-1/2 rounded bg-neutral-50" />
              </Card>
            ))}
          </div>
        ) : (
          stats.map((stat) => <AdminStatCard key={stat.label} {...stat} />)
        )}
      </section>
      {summaryQuery.isError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          <CircleAlert size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="m-0">
            {t("admin.overview.statsError", {
              message: translateServerMessage(summaryQuery.error.message, true),
            })}
          </p>
        </div>
      )}

      <section aria-labelledby="admin-sections-title">
        <div className="mb-4">
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary-500">
            {t("admin.overview.sectionsEyebrow")}
          </p>
          <h2
            id="admin-sections-title"
            className="m-0 text-lg font-extrabold text-primary-900"
          >
            {t("admin.overview.sectionsTitle")}
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {SECTION_CARDS.map(({ key, path, icon: Icon, tone }) => (
            <Link
              key={key}
              to={`/admin/${path}`}
              className="group flex min-h-32 items-center gap-4 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary-100 hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary-600 sm:p-5"
            >
              <span
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${
                  tone === "amber"
                    ? "bg-accent-50 text-accent-700"
                    : tone === "sky"
                      ? "bg-sky-50 text-sky-700"
                      : tone === "rose"
                        ? "bg-rose-50 text-rose-700"
                        : tone === "emerald"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-primary-50 text-primary-700"
                }`}
              >
                <Icon size={21} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold text-neutral-900 group-hover:text-primary-800">
                  {t(`admin.sections.${key}`)}
                </span>
                <span className="mt-1 block text-xs leading-5 text-neutral-500">
                  {t(`admin.sectionDescriptions.${key}`)}
                </span>
              </span>
              <span className="text-primary-500 transition-transform group-hover:-translate-x-1" aria-hidden="true">
                {t("admin.arrow")}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
