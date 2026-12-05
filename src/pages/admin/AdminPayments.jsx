import { useState } from "react";
import {
  CheckCheck,
  CheckCircle2,
  CircleAlert,
  CreditCard,
  RefreshCw,
  WalletCards,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  AdminActionButton,
  AdminField,
  AdminModal,
  AdminModalActions,
  AdminPageHeader,
  AdminStatus,
  AdminTable,
  AdminTableCell,
  adminControlClass,
} from "../../components/admin/AdminUI";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Pagination from "../../components/ui/Pagination";
import {
  useAdminPayments,
  useCreateAdminPayment,
} from "../../hooks/useAdminPayments";
import { translateServerMessage } from "../../utils/translateServerMessage";

const PAGE_LIMIT = 20;
const EMPTY_FORM = {
  phoneNumber: "",
  amount: "",
  received: false,
};

function formatDate(value, language, unknownDate) {
  if (!value) return unknownDate;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return unknownDate;
  return date.toLocaleString(language === "en" ? "en-US" : "ar-SY", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatAmount(value, language) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? amount.toLocaleString(language === "en" ? "en-US" : "ar-SY")
    : "—";
}

export default function AdminPayments() {
  const { t, i18n } = useTranslation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [filters, setFilters] = useState({
    userId: "",
    startDate: "",
    endDate: "",
  });
  const [page, setPage] = useState(1);
  const paymentQuery = useAdminPayments({
    page,
    limit: PAGE_LIMIT,
    ...(filters.userId && { userId: filters.userId }),
    ...(filters.startDate && { startDate: filters.startDate }),
    ...(filters.endDate && { endDate: filters.endDate }),
  });
  const createMutation = useCreateAdminPayment();
  const payments = paymentQuery.data?.items || [];
  const totalCount = paymentQuery.data?.totalCount || 0;
  const currentPageTotal = payments.reduce(
    (total, payment) => total + (Number(payment.amount) || 0),
    0,
  );

  const closeDialog = () => {
    setDialogOpen(false);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const submitPayment = async (event) => {
    event.preventDefault();
    setFormError("");
    setFeedback(null);

    const phoneNumber = form.phoneNumber.trim();
    const amount = Number(form.amount);
    if (
      !phoneNumber ||
      phoneNumber.length > 20 ||
      !Number.isInteger(amount) ||
      amount <= 0
    ) {
      setFormError(t("admin.payments.formError"));
      return;
    }
    if (!form.received) {
      setFormError(t("admin.payments.receiptRequired"));
      return;
    }

    try {
      const payment = await createMutation.mutateAsync({
        phoneNumber,
        amount,
      });
      setFeedback({
        type: "success",
        message: t("admin.payments.createSuccess", {
          amount: formatAmount(payment.amount, i18n.language),
        }),
      });
      closeDialog();
    } catch (error) {
      setFormError(
        error.message
          ? translateServerMessage(error.message, true)
          : t("admin.payments.createError"),
      );
    }
  };

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <AdminPageHeader
        title={t("admin.sections.payments")}
        description={t("admin.payments.description")}
        action={
          <AdminActionButton
            onClick={() => {
              setFeedback(null);
              setFormError("");
              setDialogOpen(true);
            }}
          >
            {t("admin.payments.addPayment")}
          </AdminActionButton>
        }
      />

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm leading-6 ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          {feedback.type === "error" ? (
            <CircleAlert size={17} className="mt-1 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCheck size={17} className="mt-1 shrink-0" aria-hidden="true" />
          )}
          <p className="m-0">{feedback.message}</p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-50 text-accent-700">
            <CreditCard size={18} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-[10px] font-bold text-neutral-500">
              {t("admin.payments.completedCount")}
            </span>
            <span className="mt-1 block text-lg font-extrabold text-primary-900">
              {paymentQuery.isSuccess
                ? formatAmount(totalCount, i18n.language)
                : "—"}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:col-span-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
            <WalletCards size={18} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-[10px] font-bold text-neutral-500">
              {t("admin.payments.pageTotal")}
            </span>
            <span className="mt-1 block truncate text-lg font-extrabold text-primary-900">
              {formatAmount(currentPageTotal, i18n.language)} SYP
            </span>
          </span>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-5 text-sky-900">
        <CheckCircle2 size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p className="m-0">{t("admin.payments.completedOnlyNotice")}</p>
      </div>

      <section
        aria-label={t("admin.payments.filtersLabel")}
        className="grid gap-3 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
      >
        <AdminField label={t("admin.payments.filterUserId")}>
          <input
            type="number"
            min="1"
            step="1"
            value={filters.userId}
            className={adminControlClass}
            onChange={(event) => updateFilter("userId", event.target.value)}
          />
        </AdminField>
        <AdminField label={t("admin.payments.startDate")}>
          <input
            type="date"
            value={filters.startDate}
            className={adminControlClass}
            onChange={(event) => updateFilter("startDate", event.target.value)}
          />
        </AdminField>
        <AdminField label={t("admin.payments.endDate")}>
          <input
            type="date"
            value={filters.endDate}
            className={adminControlClass}
            onChange={(event) => updateFilter("endDate", event.target.value)}
          />
        </AdminField>
        <div className="flex items-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10 rounded-xl"
            onClick={() => {
              setFilters({ userId: "", startDate: "", endDate: "" });
              setPage(1);
            }}
          >
            {t("admin.payments.clearFilters")}
          </Button>
        </div>
      </section>

      {paymentQuery.isPending ? (
        <Card className="px-5 py-10 text-center">
          <p role="status" className="m-0 text-sm font-semibold text-neutral-600">
            {t("admin.payments.loading")}
          </p>
        </Card>
      ) : paymentQuery.isError && !paymentQuery.data ? (
        <Card className="flex flex-col items-center gap-3 px-5 py-10 text-center">
          <CircleAlert size={22} className="text-error" aria-hidden="true" />
          <p role="alert" className="m-0 text-sm font-semibold text-rose-800">
            {t("admin.payments.loadError", {
              message: translateServerMessage(paymentQuery.error.message, true),
            })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => paymentQuery.refetch()}
            className="rounded-xl"
          >
            <RefreshCw size={14} aria-hidden="true" />
            {t("admin.payments.retry")}
          </Button>
        </Card>
      ) : (
        <>
          {paymentQuery.isError && (
            <p role="alert" className="m-0 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900">
              {t("admin.payments.refreshError", {
                message: translateServerMessage(paymentQuery.error.message, true),
              })}
            </p>
          )}
          <AdminTable
            columns={[
              t("admin.table.user"),
              t("admin.payments.paidAmount"),
              t("admin.payments.balanceAdded"),
              t("admin.table.status"),
              t("admin.table.date"),
            ]}
            empty={!payments.length}
            emptyText={t("admin.payments.empty")}
          >
            {payments.map((payment) => (
              <tr key={payment.id}>
                <AdminTableCell>
                  <span className="font-bold text-neutral-900">
                    {payment.user?.fullName ||
                      payment.userName ||
                      t("admin.payments.userReference", {
                        id: payment.userId,
                      })}
                  </span>
                </AdminTableCell>
                <AdminTableCell>
                  {formatAmount(payment.amount, i18n.language)} SYP
                </AdminTableCell>
                <AdminTableCell>
                  <span className="font-extrabold text-emerald-700">
                    +{formatAmount(payment.purchasedBalance, i18n.language)} SYP
                  </span>
                </AdminTableCell>
                <AdminTableCell>
                  <AdminStatus value="Completed" />
                </AdminTableCell>
                <AdminTableCell className="whitespace-nowrap text-xs">
                  {formatDate(
                    payment.createdAt,
                    i18n.language,
                    t("admin.payments.unknownDate"),
                  )}
                </AdminTableCell>
              </tr>
            ))}
          </AdminTable>

          {paymentQuery.isFetching && (
            <p role="status" className="m-0 text-center text-xs text-neutral-500">
              {t("admin.payments.refreshing")}
            </p>
          )}
          <Pagination
            page={paymentQuery.data?.page || page}
            totalPages={paymentQuery.data?.totalPages || 0}
            onPageChange={setPage}
            disabled={paymentQuery.isFetching}
          />
        </>
      )}

      {dialogOpen && (
        <AdminModal
          title={t("admin.payments.modalTitle")}
          onClose={closeDialog}
        >
          <form onSubmit={submitPayment}>
            <p className="mb-4 mt-0 rounded-xl bg-accent-50 px-3 py-2.5 text-xs leading-5 text-accent-900">
              {t("admin.payments.completedOnlyNotice")}
            </p>
            <div className="space-y-4">
              <AdminField
                label={t("admin.payments.phoneNumber")}
                hint={t("admin.payments.phoneNumberHint")}
              >
                <input
                  required
                  maxLength={20}
                  type="tel"
                  autoComplete="tel"
                  className={adminControlClass}
                  value={form.phoneNumber}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      phoneNumber: event.target.value,
                    }))
                  }
                />
              </AdminField>
              <AdminField label={t("admin.payments.paidAmount")} hint="SYP">
                <input
                  required
                  min="1"
                  step="1"
                  type="number"
                  className={adminControlClass}
                  value={form.amount}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      amount: event.target.value,
                    }))
                  }
                />
              </AdminField>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-neutral-200 p-3 text-xs leading-5 text-neutral-700">
                <input
                  required
                  type="checkbox"
                  checked={form.received}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      received: event.target.checked,
                    }))
                  }
                  className="mt-0.5 accent-primary-700"
                />
                <span>{t("admin.payments.confirmReceived")}</span>
              </label>
            </div>
            {formError && (
              <p role="alert" className="mb-0 mt-3 text-xs font-bold text-error">
                {formError}
              </p>
            )}
            <AdminModalActions
              onCancel={closeDialog}
              cancelText={t("admin.actions.cancel")}
              submitText={t("admin.payments.submitCompleted")}
              disabled={
                createMutation.isPending ||
                !form.received ||
                !form.phoneNumber.trim() ||
                form.phoneNumber.trim().length > 20 ||
                !form.amount
              }
            />
          </form>
        </AdminModal>
      )}
    </main>
  );
}
