import { useTranslation } from "react-i18next";
import { CalendarClock, WalletCards } from "lucide-react";
import Card from "../ui/Card";

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-800",
  confirmed: "bg-emerald-50 text-emerald-800",
  rejected: "bg-rose-50 text-rose-800",
  cancelled: "bg-neutral-100 text-neutral-700",
};

function formatDate(value, language) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString(language === "en" ? "en-US" : "ar-SY", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

export default function PaymentsHistoryTab({ payments }) {
  const { t, i18n } = useTranslation();

  return payments.length ? (
    <Card className="overflow-hidden bg-white">
      <ul className="m-0 list-none divide-y divide-neutral-100 p-0">
        {payments.map((payment) => (
          <li
            key={payment.id}
            className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1.3fr)_repeat(2,minmax(7rem,0.7fr))_auto] sm:items-center sm:px-5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700">
                <WalletCards size={19} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="m-0 truncate text-sm font-extrabold text-neutral-800">
                  {t(payment.packageNameKey)}
                </h3>
                <p className="mb-0 mt-1 text-xs text-neutral-500">
                  {payment.reference}
                </p>
              </div>
            </div>
            <div>
              <p className="m-0 text-[0.6875rem] text-neutral-500">
                {t("wallet.paymentAmount")}
              </p>
              <p className="mb-0 mt-1 text-sm font-bold text-neutral-800">
                {Number(payment.paidAmount).toLocaleString("en-US")} {t("wallet.currency")}
              </p>
            </div>
            <div>
              <p className="m-0 text-[0.6875rem] text-neutral-500">
                {t("wallet.balancePurchased")}
              </p>
              <p className="mb-0 mt-1 text-sm font-bold text-primary-700">
                {Number(payment.walletAmount).toLocaleString("en-US")} {t("wallet.currency")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                  STATUS_STYLES[payment.status] || "bg-neutral-100 text-neutral-700"
                }`}
              >
                {t(`wallet.paymentStatuses.${payment.status}`)}
              </span>
              <time
                dateTime={payment.createdAt}
                className="inline-flex items-center gap-1 text-[0.6875rem] text-neutral-500"
              >
                <CalendarClock size={13} aria-hidden="true" />
                {formatDate(payment.createdAt, i18n.language)}
              </time>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  ) : (
    <Card className="px-5 py-10 text-center">
      <p className="m-0 text-sm text-neutral-500">{t("wallet.noPayments")}</p>
    </Card>
  );
}
