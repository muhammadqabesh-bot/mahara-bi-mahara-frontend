import {
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const TRANSACTION_LABELS = {
  Purchase: "purchase",
  Hold: "hold",
  Release: "release",
  LessonEarn: "lessonEarn",
  AdminAdjustment: "adjustment",
  SignupBonus: "bonus",
};

function formatDate(value, language) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(language === "en" ? "en-US" : "ar-SY", {
    month: "short",
    day: "numeric",
  });
}

export default function RecentTransactionsSection({
  transactions = [],
  currency = "SYP",
  isLoading = false,
}) {
  const { t, i18n } = useTranslation();

  return (
    <section
      aria-labelledby="dashboard-recent-transactions"
      className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-primary-500">
            {t("dashboard.activityEyebrow")}
          </p>
          <h2
            id="dashboard-recent-transactions"
            className="m-0 text-lg font-extrabold text-primary-900"
          >
            {t("dashboard.recentTransactions")}
          </h2>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-50 text-primary-700">
          <ReceiptText size={17} aria-hidden="true" />
        </span>
      </div>

      {isLoading ? (
        <p role="status" className="mb-0 mt-5 text-sm text-neutral-500">
          {t("dashboard.loadingTransactions")}
        </p>
      ) : transactions.length ? (
        <ul className="mb-0 mt-4 list-none divide-y divide-neutral-100 p-0">
          {transactions.slice(0, 4).map((transaction) => {
            const isPositive = Number(transaction.amount) >= 0;
            const amount = Math.abs(Number(transaction.amount) || 0);
            const DirectionIcon = isPositive ? ArrowDownLeft : ArrowUpRight;
            const labelKey =
              TRANSACTION_LABELS[transaction.type] || "adjustment";
            return (
              <li
                key={transaction.id}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                    isPositive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  <DirectionIcon size={17} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-extrabold text-neutral-800">
                    {t(`dashboard.transactionTypes.${labelKey}`)}
                  </span>
                  <time
                    dateTime={transaction.createdAt}
                    className="mt-1 block text-[10px] font-medium text-neutral-500"
                  >
                    {formatDate(transaction.createdAt, i18n.language)}
                  </time>
                </span>
                <span
                  className={`shrink-0 text-xs font-extrabold ${
                    isPositive ? "text-emerald-700" : "text-rose-700"
                  }`}
                  dir="ltr"
                >
                  {isPositive ? "+" : "−"}
                  {amount.toLocaleString(i18n.language === "en" ? "en-US" : "ar-SY")}{" "}
                  {currency}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mb-0 mt-5 text-sm text-neutral-500">
          {t("dashboard.noTransactions")}
        </p>
      )}

      <Link
        to="/wallet"
        className="mt-4 flex min-h-10 items-center justify-center rounded-xl bg-neutral-50 px-3 text-xs font-extrabold text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600"
      >
        {t("dashboard.viewWalletHistory")}
      </Link>
    </section>
  );
}
