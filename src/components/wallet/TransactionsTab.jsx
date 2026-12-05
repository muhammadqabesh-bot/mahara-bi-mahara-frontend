import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowDownLeft, ArrowUpRight, ExternalLink, ReceiptText } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Chip from "../ui/Chip";
import Pagination from "../ui/Pagination";
import { formatAmount } from "./walletUtils";
import { WALLET_TRANSACTION_TYPES } from "../../api/wallet.api";
import { useWalletTransactions } from "../../hooks/useWallet";
import { translateServerMessage } from "../../utils/translateServerMessage";

const PAGE_SIZE = 10;

const TRANSACTION_TYPES = ["all", ...WALLET_TRANSACTION_TYPES];

function formatDate(value, language) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString(language === "en" ? "en-US" : "ar-SY", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

export default function TransactionsTab({ currency = "SYP" }) {
  const { t, i18n } = useTranslation();
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);
  const transactionsQuery = useWalletTransactions({
    type: type === "all" ? undefined : type,
    page,
    pageSize: PAGE_SIZE,
  });
  const pageItems = transactionsQuery.data?.items || [];
  const pagination = transactionsQuery.data?.pagination;

  const changeType = (nextType) => {
    setType(nextType);
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div
        role="group"
        aria-label={t("wallet.transactionTypeFilter")}
        className="flex flex-wrap gap-2"
      >
        {TRANSACTION_TYPES.map((value) => (
          <Chip
            key={value}
            size="sm"
            active={type === value}
            tone={type === value ? "primary" : "soft"}
            onClick={() => changeType(value)}
          >
            {t(`wallet.transactionTypes.${value}`)}
          </Chip>
        ))}
      </div>

      {transactionsQuery.isPending ? (
        <Card className="px-5 py-10 text-center">
          <p role="status" className="m-0 text-sm text-neutral-500">
            {t("wallet.transactionsLoading")}
          </p>
        </Card>
      ) : transactionsQuery.isError ? (
        <Card className="px-5 py-10 text-center">
          <p role="alert" className="m-0 text-sm text-rose-800">
            {t("wallet.transactionsError", {
              message: translateServerMessage(
                transactionsQuery.error.message,
                true,
              ),
            })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => transactionsQuery.refetch()}
            className="mt-4"
          >
            {t("wallet.retry")}
          </Button>
        </Card>
      ) : pageItems.length > 0 ? (
        <Card className="overflow-hidden bg-white">
          <ul className="m-0 list-none divide-y divide-neutral-100 p-0">
            {pageItems.map((item) => {
              const isCredit = item.direction === "credit";
              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        isCredit
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft size={18} aria-hidden="true" />
                      ) : (
                        <ArrowUpRight size={18} aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="m-0 text-sm font-extrabold text-neutral-800">
                          {t(`wallet.transactionTypes.${item.type}`)}
                        </h3>
                        {item.status && (
                          <span
                            className={`rounded-full px-2.5 py-1 text-[0.6875rem] font-bold ${
                              item.status === "rejected"
                                ? "bg-rose-50 text-rose-800"
                                : item.status === "pending"
                                  ? "bg-amber-50 text-amber-800"
                                  : "bg-emerald-50 text-emerald-800"
                            }`}
                          >
                            {t(`wallet.transactionStatuses.${item.status}`)}
                          </span>
                        )}
                      </div>
                      <p className="mb-0 mt-1 truncate text-xs text-neutral-600">
                        {item.description ||
                          t(`wallet.transactionTypes.${item.type}`)}
                      </p>
                      <time
                        dateTime={item.createdAt}
                        className="mt-1 block text-[0.6875rem] text-neutral-500"
                      >
                        {formatDate(item.createdAt, i18n.language)}
                      </time>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span
                      className={`text-base font-extrabold tabular-nums ${
                        isCredit ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {isCredit ? "+" : "−"}
                      {formatAmount(item.amount)} {currency}
                    </span>
                    {item.lessonId ? (
                      <Link
                        to="/bookings"
                        className="inline-flex items-center gap-1 text-xs font-bold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
                      >
                        <ReceiptText size={14} aria-hidden="true" />
                        {t("wallet.lessonReference", {
                          reference: item.reference,
                        })}
                        <ExternalLink size={12} aria-hidden="true" />
                      </Link>
                    ) : (
                      <span className="text-xs font-semibold text-neutral-500">
                        {item.reference}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      ) : (
        <Card className="px-5 py-10 text-center">
          <p className="m-0 text-sm text-neutral-500">{t("wallet.noTransactions")}</p>
        </Card>
      )}
      <Pagination
        page={pagination?.page ?? page}
        totalPages={pagination?.totalPages ?? 1}
        onPageChange={setPage}
        disabled={transactionsQuery.isFetching}
      />
    </div>
  );
}
