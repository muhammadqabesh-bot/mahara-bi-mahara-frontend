import { useTranslation } from "react-i18next";
import { ArrowDownLeft, ArrowUpRight, Plus, WalletCards } from "lucide-react";
import Button from "../ui/Button";
import Card from "../ui/Card";
import { formatAmount } from "./walletUtils";

export default function WalletSummaryCards({
  available,
  held,
  transactionCount,
  latestTransaction,
  onBuy,
  totalBalance,
  currency = "SYP",
  isLoading = false,
}) {
  const { t } = useTranslation();

  return (
    <section className="grid gap-4 lg:grid-cols-[1.05fr_1fr_0.95fr]">
      <Card className="relative overflow-hidden border border-neutral-200 bg-white p-5 text-slate-900 shadow-sm sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -end-10 h-48 w-48 rounded-full border-[1.25rem] border-primary-100/60"
        />
        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between gap-3">
            <p className="m-0 text-sm font-semibold text-neutral-600">
              {t("wallet.availableBalance")}
            </p>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-50 text-accent-700">
              <WalletCards size={21} aria-hidden="true" />
            </span>
          </div>
          <p className="mb-0 mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {isLoading ? t("wallet.balanceLoading") : formatAmount(available)}
          </p>
          <p className="mb-0 mt-1 text-xs font-semibold text-accent-300">
            {currency}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onBuy}
            className="mt-6 w-full sm:w-fit"
          >
            <Plus size={17} aria-hidden="true" />
            {t("wallet.buyBalance")}
          </Button>
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="m-0 text-sm font-semibold text-neutral-600">
            {t("wallet.heldBalance")}
          </p>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700">
            <ArrowDownLeft size={21} aria-hidden="true" />
          </span>
        </div>
        <p className="mb-0 mt-5 text-3xl font-extrabold tracking-tight text-neutral-800">
          {isLoading ? t("wallet.balanceLoading") : formatAmount(held)}
        </p>
        <p className="mb-0 mt-1 text-xs font-bold text-neutral-500">
          {currency}
        </p>
        <p className="mb-0 mt-4 text-xs leading-5 text-neutral-600">
          {t("wallet.heldBalanceNote")}
        </p>
      </Card>

      <Card className="flex flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="m-0 text-sm font-semibold text-neutral-600">
            {t("wallet.totalBalance")}
          </p>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-50 text-primary-700">
            <ArrowUpRight size={21} aria-hidden="true" />
          </span>
        </div>
        <p className="mb-0 mt-5 text-3xl font-extrabold tracking-tight text-neutral-800">
          {isLoading ? t("wallet.balanceLoading") : formatAmount(totalBalance)}
        </p>
        <p className="mb-0 mt-1 text-xs font-bold text-neutral-500">
          {currency}
        </p>
        <div className="mt-3 border-t border-neutral-100 pt-3">
          <p className="mb-1 mt-0 text-xs font-semibold text-neutral-500">
            {t("wallet.transactionCount", { count: transactionCount })}
          </p>
          <p className="mb-1 mt-2 text-xs font-semibold text-neutral-500">
            {t("wallet.latestTransaction")}
          </p>
          <p className="m-0 truncate text-sm font-bold text-primary-800">
            {latestTransaction
              ? latestTransaction.description || t(`wallet.transactionTypes.${latestTransaction.type}`)
              : t("wallet.noTransactions")}
          </p>
        </div>
      </Card>
    </section>
  );
}
