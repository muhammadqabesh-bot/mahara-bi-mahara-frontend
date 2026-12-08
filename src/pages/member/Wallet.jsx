import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { ArrowDownUp, ReceiptText } from "lucide-react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import BuyBalanceModal from "../../components/wallet/BuyBalanceModal";
import PaymentsHistoryTab from "../../components/wallet/PaymentsHistoryTab";
import TransactionsTab from "../../components/wallet/TransactionsTab";
import WalletSummaryCards from "../../components/wallet/WalletSummaryCards";
import {
  MOCK_PACKAGES,
  MOCK_PAYMENTS,
} from "../../data/mockWallet";
import { useWallet, useWalletTransactions } from "../../hooks/useWallet";
import { translateServerMessage } from "../../utils/translateServerMessage";

export default function Wallet() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const walletQuery = useWallet();
  const transactionSummaryQuery = useWalletTransactions({
    page: 1,
    pageSize: 1,
  });
  const [payments, setPayments] = useState(() => [...MOCK_PAYMENTS]);
  const [activeTab, setActiveTab] = useState("transactions");
  const [buyModalOpen, setBuyModalOpen] = useState(
    () => new URLSearchParams(location.search).get("tab") === "topup",
  );
  const [notice, setNotice] = useState("");

  const wallet = walletQuery.data;
  const latestTransaction = transactionSummaryQuery.data?.items?.[0] ?? null;
  const transactionCount =
    transactionSummaryQuery.data?.pagination?.total ?? 0;

  const createPurchase = (selectedPackage) => {
    if (!selectedPackage?.active) return;
    const now = new Date().toISOString();
    const nextPayment = {
      id: `payment-local-${Date.now()}`,
      packageId: selectedPackage.id,
      packageNameKey: selectedPackage.nameKey,
      paidAmount: selectedPackage.price,
      walletAmount: selectedPackage.balance,
      status: "pending",
      createdAt: now,
      reference: `PAY-${Date.now().toString().slice(-6)}`,
    };
    setPayments((current) => [nextPayment, ...current]);
    setBuyModalOpen(false);
    setActiveTab("payments");
    setNotice(t("wallet.pendingPaymentCreated"));
  };

  return (
    <main
      className="min-h-[calc(100dvh-76px)] bg-neutral-50 py-7 sm:py-9"
      dir={i18n.dir()}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1 mt-0 text-xs font-bold tracking-wide text-accent-600">
              {t("wallet.eyebrow")}
            </p>
            <h1 className="m-0 text-2xl font-extrabold text-primary-800 sm:text-3xl">
              {t("wallet.title")}
            </h1>
            <p className="mb-0 mt-2 max-w-2xl text-sm leading-6 text-neutral-600">
              {t("wallet.description")}
            </p>
          </div>
          <Button
            type="button"
            onClick={() => setBuyModalOpen(true)}
            className="sm:hidden"
          >
            {t("wallet.buyBalance")}
          </Button>
        </header>

        <WalletSummaryCards
          available={wallet?.availableBalance ?? 0}
          held={wallet?.heldBalance ?? 0}
          totalBalance={wallet?.totalBalance ?? 0}
          currency={wallet?.currency || "SYP"}
          transactionCount={transactionCount}
          latestTransaction={latestTransaction}
          onBuy={() => setBuyModalOpen(true)}
          isLoading={walletQuery.isPending}
        />

        {walletQuery.isPending ? (
          <Card className="px-5 py-3">
            <p role="status" className="m-0 text-sm text-neutral-600">
              {t("wallet.balanceLoading")}
            </p>
          </Card>
        ) : walletQuery.isError ? (
          <Card className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
            <p role="alert" className="m-0 text-sm text-rose-800">
              {t("wallet.balanceError", {
                message: translateServerMessage(walletQuery.error.message, true),
              })}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => walletQuery.refetch()}
            >
              {t("wallet.retry")}
            </Button>
          </Card>
        ) : null}

        {notice && (
          <div
            role="status"
            className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-900"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label={t("wallet.dismissNotice")}
              className="rounded-md px-2 font-bold hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              ×
            </button>
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div
            role="tablist"
            aria-label={t("wallet.historyTabs")}
            className="flex border-b border-neutral-100 px-3 pt-3 sm:px-5"
          >
            {[
              ["transactions", "wallet.transactionsTab", ArrowDownUp],
              ["payments", "wallet.paymentsTab", ReceiptText],
            ].map(([value, key, Icon]) => {
              const selected = activeTab === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(value)}
                  className={`inline-flex min-h-12 items-center gap-2 border-b-2 px-4 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 ${
                    selected
                      ? "border-primary-700 text-primary-800"
                      : "border-transparent text-neutral-500 hover:text-primary-700"
                  }`}
                >
                  <Icon size={16} aria-hidden="true" />
                  {t(key)}
                </button>
              );
            })}
          </div>
          <div className="p-4 sm:p-5" role="tabpanel">
            {activeTab === "transactions" ? (
              <TransactionsTab currency={wallet?.currency || "SYP"} />
            ) : (
              <PaymentsHistoryTab payments={payments} />
            )}
          </div>
        </section>

        <p className="m-0 text-center text-xs text-neutral-500">
          {t("wallet.demoNotice")}
        </p>
      </div>

      {buyModalOpen && (
        <BuyBalanceModal
          packages={MOCK_PACKAGES}
          onClose={() => setBuyModalOpen(false)}
          onPurchase={createPurchase}
        />
      )}
    </main>
  );
}
