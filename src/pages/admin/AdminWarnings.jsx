import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  BellRing,
  CheckCheck,
  CircleAlert,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { WarningType } from "../../constants/enums";
import { getAdminUsers } from "../../api/adminUsers.api";
import {
  AdminActionButton,
  AdminField,
  AdminModal,
  AdminModalActions,
  AdminPageHeader,
  AdminTable,
  AdminTableCell,
  adminControlClass,
} from "../../components/admin/AdminUI";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Pagination from "../../components/ui/Pagination";
import {
  useAdminWarnings,
  useCreateUserWarning,
} from "../../hooks/useAdminWarnings";
import { translateServerMessage } from "../../utils/translateServerMessage";

const PAGE_SIZE = 10;
const EMPTY_FORM = { userId: "", warningType: "", reason: "", notes: "" };

const WARNING_TYPE_NAMES = {
  [WarningType.Spam]: "Spam",
  [WarningType.InappropriateBehavior]: "InappropriateBehavior",
  [WarningType.NoShow]: "NoShow",
  [WarningType.FakeInformation]: "FakeInformation",
  [WarningType.Other]: "Other",
};

function getWarningTypeKey(value) {
  const numericValue = Number(value);
  if (WARNING_TYPE_NAMES[numericValue]) return String(numericValue);
  const normalized = String(value ?? "").replace(/[\s_-]/g, "").toLowerCase();
  const match = Object.entries(WARNING_TYPE_NAMES).find(
    ([, name]) => name.toLowerCase() === normalized,
  );
  return match?.[0] || null;
}

function getUsersList(response) {
  const payload =
    response?.data && !Array.isArray(response.data)
      ? response.data
      : response;
  const users = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : null;
  if (!users) {
    throw new Error("The users response did not contain a user list.");
  }
  return users;
}

function formatDate(value, language, unknownDate) {
  if (!value) return unknownDate;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return unknownDate;
  return date.toLocaleString(language === "en" ? "en-US" : "ar-SY", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function AdminWarnings() {
  const { t, i18n } = useTranslation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [page, setPage] = useState(1);
  const warningsQuery = useAdminWarnings({ page, pageSize: PAGE_SIZE });
  const usersQuery = useQuery({
    queryKey: ["admin", "users", { page: 1, pageSize: 100 }],
    queryFn: async ({ signal }) =>
      getUsersList(await getAdminUsers({ page: 1, pageSize: 100 }, signal)),
    enabled: dialogOpen,
  });
  const createMutation = useCreateUserWarning();
  const warningsData = warningsQuery.data;
  const warningRows = warningsData?.warnings.data || [];
  const frequentWarningsUsers = warningsData?.frequentWarningsUsers || [];
  const validUserSelection =
    Number.isInteger(Number(form.userId)) &&
    Number(form.userId) > 0 &&
    usersQuery.data?.some(
      (user) => Number(user.id) === Number(form.userId),
    );
  const validWarningType = Object.values(WarningType).includes(
    Number(form.warningType),
  );

  const closeDialog = () => {
    setDialogOpen(false);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const issueWarning = async (event) => {
    event.preventDefault();
    setFormError("");
    setFeedback(null);
    const userId = Number(form.userId);
    const warningType = Number(form.warningType);
    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !usersQuery.data?.some((user) => Number(user.id) === userId) ||
      !Object.values(WarningType).includes(warningType) ||
      !form.reason.trim()
    ) {
      setFormError(t("admin.warnings.formError"));
      return;
    }

    try {
      await createMutation.mutateAsync({
        userId,
        dto: {
          warningType,
          reason: form.reason.trim(),
          ...(form.notes.trim() && { notes: form.notes.trim() }),
        },
      });
      setFeedback({
        type: "success",
        message: t("admin.warnings.createSuccess"),
      });
      closeDialog();
    } catch (error) {
      setFormError(
        error.message
          ? translateServerMessage(error.message, true)
          : t("admin.warnings.createError"),
      );
    }
  };

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <AdminPageHeader
        title={t("admin.sections.warnings")}
        description={t("admin.warnings.description")}
        action={
          <AdminActionButton
            onClick={() => {
              setFeedback(null);
              setFormError("");
              setDialogOpen(true);
            }}
          >
            {t("admin.warnings.issueWarning")}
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

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="m-0 text-sm font-extrabold text-amber-900">
              {t("admin.warnings.documentationTitle")}
            </p>
            <p className="mb-0 mt-1 text-xs leading-5 text-amber-900/80">
              {t("admin.warnings.documentationNotice")}
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-rose-100 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-rose-700">
            <BellRing size={16} aria-hidden="true" />
            <p className="m-0 text-xs font-extrabold">
              {t("admin.warnings.repeatTitle")}
            </p>
          </div>
          {warningsQuery.isPending ? (
            <p role="status" className="mb-0 mt-3 text-xs text-neutral-500">
              {t("admin.warnings.loading")}
            </p>
          ) : frequentWarningsUsers.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {frequentWarningsUsers.map((user) => (
                <span
                  key={user.userId}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-800"
                >
                  {user.fullName || t("admin.warnings.unknownUser")}
                  <span className="rounded-full bg-white px-1.5 py-0.5">
                    {user.warningsCount}
                  </span>
                </span>
              ))}
            </div>
          ) : (
            <p className="mb-0 mt-2 text-xs text-neutral-500">
              {t("admin.warnings.noRepeatUsers")}
            </p>
          )}
        </div>
      </div>

      {warningsQuery.isPending ? (
        <Card className="px-5 py-10 text-center">
          <p role="status" className="m-0 text-sm font-semibold text-neutral-600">
            {t("admin.warnings.loading")}
          </p>
        </Card>
      ) : warningsQuery.isError && !warningsData ? (
        <Card className="flex flex-col items-center gap-3 px-5 py-10 text-center">
          <CircleAlert size={22} className="text-error" aria-hidden="true" />
          <p role="alert" className="m-0 text-sm font-semibold text-rose-800">
            {t("admin.warnings.loadError", {
              message: translateServerMessage(warningsQuery.error.message, true),
            })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => warningsQuery.refetch()}
            className="rounded-xl"
          >
            <RefreshCw size={14} aria-hidden="true" />
            {t("admin.warnings.retry")}
          </Button>
        </Card>
      ) : (
        <>
          {warningsQuery.isError && (
            <p role="alert" className="m-0 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900">
              {t("admin.warnings.refreshError", {
                message: translateServerMessage(warningsQuery.error.message, true),
              })}
            </p>
          )}
          <AdminTable
            columns={[
              t("admin.table.user"),
              t("admin.warnings.type"),
              t("admin.warnings.reason"),
              t("admin.table.date"),
              t("admin.warnings.totalForUser"),
            ]}
            empty={!warningRows.length}
            emptyText={t("admin.warnings.empty")}
          >
            {warningRows.map((warning) => {
              const warningTypeKey = getWarningTypeKey(warning.warningType);
              const count = Number(warning.userWarningsCount) || 0;
              return (
                <tr key={warning.id}>
                  <AdminTableCell>
                    <span className="font-bold text-neutral-900">
                      {warning.user?.fullName ||
                        t("admin.warnings.unknownUser")}
                    </span>
                  </AdminTableCell>
                  <AdminTableCell>
                    {warningTypeKey
                      ? t(`admin.warnings.types.${warningTypeKey}`)
                      : t("admin.warnings.unknownType")}
                  </AdminTableCell>
                  <AdminTableCell className="max-w-[24rem] text-xs leading-5">
                    <span>{warning.reason}</span>
                    {warning.notes && (
                      <span className="mt-1 block text-neutral-500">
                        {t("admin.warnings.notesLabel")}: {warning.notes}
                      </span>
                    )}
                  </AdminTableCell>
                  <AdminTableCell className="whitespace-nowrap text-xs">
                    {formatDate(
                      warning.createdAt,
                      i18n.language,
                      t("admin.warnings.unknownDate"),
                    )}
                  </AdminTableCell>
                  <AdminTableCell>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                        count >= 3
                          ? "bg-rose-50 text-rose-800"
                          : "bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {count >= 3 && (
                        <AlertTriangle size={12} aria-hidden="true" />
                      )}
                      {count}
                    </span>
                  </AdminTableCell>
                </tr>
              );
            })}
          </AdminTable>

          {warningsQuery.isFetching && (
            <p role="status" className="m-0 text-center text-xs text-neutral-500">
              {t("admin.warnings.refreshing")}
            </p>
          )}
          <Pagination
            page={warningsData?.warnings.page || page}
            totalPages={warningsData?.warnings.totalPages || 0}
            onPageChange={setPage}
            disabled={warningsQuery.isFetching}
          />
        </>
      )}

      <div className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-900">
        <ShieldCheck size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p className="m-0">{t("admin.warnings.noAutomaticStatusChange")}</p>
      </div>

      {dialogOpen && (
        <AdminModal
          title={t("admin.warnings.modalTitle")}
          onClose={closeDialog}
        >
          <form onSubmit={issueWarning}>
            <div className="space-y-4">
              <AdminField
                label={t("admin.warnings.userId")}
                hint={t("admin.warnings.userIdHint")}
              >
                <select
                  required
                  value={form.userId}
                  className={adminControlClass}
                  disabled={
                    usersQuery.isPending ||
                    Boolean(usersQuery.error) ||
                    !(usersQuery.data?.length > 0)
                  }
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      userId: Number(event.target.value) || "",
                    }))
                  }
                >
                  <option value="">{t("admin.forms.selectUser")}</option>
                  {(usersQuery.data || []).map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.fullName} (#{user.id})
                    </option>
                  ))}
                </select>
              </AdminField>
              <AdminField label={t("admin.warnings.type")}>
                <select
                  required
                  value={form.warningType}
                  className={adminControlClass}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      warningType: Number(event.target.value) || "",
                    }))
                  }
                >
                  <option value="">{t("admin.forms.selectType")}</option>
                  {Object.entries(WarningType).map(([name, value]) => (
                    <option key={value} value={value}>
                      {t(
                        `admin.warnings.types.${value}`,
                        { defaultValue: name },
                      )}
                    </option>
                  ))}
                </select>
              </AdminField>
              <AdminField label={t("admin.warnings.reason")}>
                <textarea
                  required
                  rows={3}
                  value={form.reason}
                  className={`${adminControlClass} py-2`}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      reason: event.target.value,
                    }))
                  }
                  placeholder={t("admin.warnings.reasonPlaceholder")}
                />
              </AdminField>
              <AdminField label={t("admin.warnings.notes")}>
                <textarea
                  rows={2}
                  value={form.notes}
                  className={`${adminControlClass} py-2`}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                  placeholder={t("admin.warnings.notesPlaceholder")}
                />
              </AdminField>
            </div>
            {usersQuery.isPending && (
              <p role="status" className="mb-0 mt-3 text-xs text-neutral-500">
                {t("admin.warnings.usersLoading")}
              </p>
            )}
            {usersQuery.isError && (
              <p role="alert" className="mb-0 mt-3 text-xs font-bold text-error">
                {t("admin.warnings.usersError", {
                  message: translateServerMessage(usersQuery.error.message, true),
                })}
              </p>
            )}
            {!usersQuery.isPending &&
              !usersQuery.isError &&
              usersQuery.data?.length === 0 && (
                <p className="mb-0 mt-3 text-xs text-neutral-500">
                  {t("admin.warnings.noUsers")}
                </p>
              )}
            {formError && (
              <p role="alert" className="mb-0 mt-3 text-xs font-bold text-error">
                {formError}
              </p>
            )}
            <AdminModalActions
              onCancel={closeDialog}
              cancelText={t("admin.actions.cancel")}
              submitText={t("admin.warnings.issueWarning")}
              disabled={
                createMutation.isPending ||
                usersQuery.isPending ||
                Boolean(usersQuery.error) ||
                !validUserSelection ||
                !validWarningType ||
                !form.reason.trim()
              }
            />
          </form>
        </AdminModal>
      )}
    </main>
  );
}
