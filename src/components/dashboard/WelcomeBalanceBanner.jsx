import { ArrowDownToLine, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { translateServerMessage } from "../../utils/translateServerMessage";

function formatAmount(amount, language) {
  return Number(amount || 0).toLocaleString(language === "en" ? "en-US" : "ar-SY");
}

export default function WelcomeBalanceBanner({
  user = null,
  availableBalance = 0,
  heldBalance = 0,
  currency = "SYP",
  isLoading = false,
  error = null,
}) {
  const { t, i18n } = useTranslation();
  const name = user?.FullName || user?.fullName || user?.name || t("dashboard.defaultName");

  return (
    <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-grad-royal px-5 py-6 text-white shadow-[0_18px_50px_-28px_rgba(51,21,81,0.8)] sm:px-8 sm:py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 -top-32 -z-10 h-80 w-80 rounded-full border-[34px] border-white/[0.07]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 end-24 -z-10 h-72 w-72 rounded-full border border-accent-300/20"
      />
      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white/85">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
            {t("dashboard.balanceEyebrow")}
          </div>
          <h2 className="mb-0 mt-4 text-2xl font-extrabold leading-tight sm:text-3xl">
            {t("dashboard.greeting", { name })}
          </h2>
          <p className="mb-0 mt-2 max-w-xl text-sm leading-6 text-white/75">
            {t("dashboard.welcomeDescription")}
          </p>
          <Link
            to="/wallet?tab=topup"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent-400 px-5 text-sm font-extrabold text-primary-900 shadow-sm transition hover:bg-accent-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowDownToLine size={17} aria-hidden="true" />
            {t("dashboard.topUp")}
          </Link>
        </div>

        <div className="relative rounded-2xl border border-white/15 bg-primary-900/20 p-4 backdrop-blur-sm sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-accent-300">
                <WalletCards size={21} aria-hidden="true" />
              </span>
              <span className="text-sm font-bold text-white/80">
                {t("dashboard.availableBalance")}
              </span>
            </div>
            <span className="rounded-full bg-emerald-300/15 px-2.5 py-1 text-[10px] font-extrabold text-emerald-100">
              {t("dashboard.availableTag")}
            </span>
          </div>
          <p className="mb-0 mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span
              role={isLoading ? "status" : undefined}
              className="text-3xl font-extrabold tracking-tight sm:text-4xl"
            >
              {isLoading ? t("dashboard.loadingBalance") : formatAmount(availableBalance, i18n.language)}
            </span>
            <span className="text-sm font-bold text-white/70">{currency}</span>
          </p>
          <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-white/[0.08] px-3.5 py-3">
            <span className="text-xs font-semibold text-white/75">
              {t("dashboard.heldBalance")}
            </span>
            <span className="text-sm font-extrabold text-accent-200">
              {isLoading
                ? "—"
                : `${formatAmount(heldBalance, i18n.language)} ${currency}`}
            </span>
          </div>
          {error && (
            <p role="alert" className="mb-0 mt-3 text-xs leading-5 text-rose-100">
              {t("dashboard.balanceError", {
                message: translateServerMessage(error.message, true),
              })}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
