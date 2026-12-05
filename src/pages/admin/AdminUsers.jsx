import { useState } from "react";
import {
  Ban,
  CheckCheck,
  CircleAlert,
  RefreshCw,
  UserRoundCheck,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  AdminField,
  AdminModal,
  AdminModalActions,
  AdminPageHeader,
  AdminSearch,
  AdminStatus,
  AdminTable,
  AdminTableCell,
  adminControlClass,
} from "../../components/admin/AdminUI";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Pagination from "../../components/ui/Pagination";
import useDebounce from "../../hooks/useDebounce";
import {
  useAdminUsers,
  useUpdateAdminUserStatus,
} from "../../hooks/useAdminUsers";
import { translateServerMessage } from "../../utils/translateServerMessage";

const PAGE_SIZE = 10;
const USER_STATUSES = ["Active", "Suspended", "Banned"];

function normalizeStatus(status) {
  const normalized = String(status ?? "").trim().toLowerCase();
  return USER_STATUSES.find((value) => value.toLowerCase() === normalized) || null;
}

function getStatusActionLabel(status, t) {
  if (status === "Active") return t("admin.users.actions.reactivate");
  if (status === "Suspended") return t("admin.users.actions.suspend");
  return t("admin.users.actions.ban");
}

function getUserActivity(user) {
  return {
    lessons: Number(user.activity?.lessonsCount) || 0,
    requests: Number(user.activity?.connectRequestsCount) || 0,
    transactions: Number(user.activity?.balanceTransactionsCount) || 0,
  };
}

export default function AdminUsers() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedAction, setSelectedAction] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const debouncedSearch = useDebounce(search.trim().slice(0, 100), 300);
  const usersQuery = useAdminUsers({
    search: debouncedSearch,
    status: statusFilter,
    page,
    pageSize: PAGE_SIZE,
  });
  const statusMutation = useUpdateAdminUserStatus();
  const users = usersQuery.data?.data || [];

  const updateFilter = (callback) => {
    setPage(1);
    callback();
  };

  const closeAction = () => setSelectedAction(null);

  const confirmAction = async (event) => {
    event.preventDefault();
    if (!selectedAction) return;
    setFeedback(null);
    try {
      const updatedUser = await statusMutation.mutateAsync({
        userId: selectedAction.user.id,
        status: selectedAction.nextStatus,
      });
      setFeedback({
        type: "success",
        message: t("admin.users.statusUpdated", {
          name:
            updatedUser.fullName ||
            selectedAction.user.fullName ||
            `#${selectedAction.user.id}`,
          status: t(`admin.status.${selectedAction.nextStatus}`),
        }),
      });
      closeAction();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message
          ? translateServerMessage(error.message, true)
          : t("admin.users.statusUpdateError"),
      });
    }
  };

  const statusOptions = [
    ["", t("admin.users.filters.all")],
    ["Active", t("admin.status.Active")],
    ["Suspended", t("admin.status.Suspended")],
    ["Banned", t("admin.status.Banned")],
  ];

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <AdminPageHeader
        title={t("admin.sections.users")}
        description={t("admin.users.description")}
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

      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-100 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
        <AdminSearch
          value={search}
          onChange={(value) =>
            updateFilter(() => setSearch(value.slice(0, 100)))
          }
          placeholder={t("admin.users.searchPlaceholder")}
        />
        <label className="block shrink-0">
          <span className="sr-only">{t("admin.users.filterByStatus")}</span>
          <select
            value={statusFilter}
            onChange={(event) =>
              updateFilter(() => setStatusFilter(event.target.value))
            }
            className={`${adminControlClass} sm:w-48`}
          >
            {statusOptions.map(([value, label]) => (
              <option key={value || "all"} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {usersQuery.isPending ? (
        <Card className="px-5 py-10 text-center">
          <p role="status" className="m-0 text-sm font-semibold text-neutral-600">
            {t("admin.users.loading")}
          </p>
        </Card>
      ) : usersQuery.isError && !usersQuery.data ? (
        <Card className="flex flex-col items-center gap-3 px-5 py-10 text-center">
          <CircleAlert size={22} className="text-error" aria-hidden="true" />
          <p role="alert" className="m-0 text-sm font-semibold text-rose-800">
            {t("admin.users.loadError", {
              message: translateServerMessage(usersQuery.error.message, true),
            })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => usersQuery.refetch()}
            className="rounded-xl"
          >
            <RefreshCw size={14} aria-hidden="true" />
            {t("admin.users.retry")}
          </Button>
        </Card>
      ) : (
        <>
          {usersQuery.isError && (
            <p role="alert" className="m-0 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900">
              {t("admin.users.refreshError", {
                message: translateServerMessage(usersQuery.error.message, true),
              })}
            </p>
          )}
          <AdminTable
            columns={[
              t("admin.table.user"),
              t("admin.users.activity"),
              t("admin.users.warnings"),
              t("admin.table.status"),
              t("admin.table.actions"),
            ]}
            empty={!users.length}
            emptyText={t("admin.users.empty")}
          >
            {users.map((user) => {
              const status = normalizeStatus(user.status);
              const activity = getUserActivity(user);
              const highWarnings = Number(user.warningsCount) >= 3;
              return (
                <tr key={user.id}>
                  <AdminTableCell>
                    <div className="flex min-w-48 items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-50 text-sm font-extrabold text-primary-700">
                        {(user.fullName || "?").trim().charAt(0)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-extrabold text-neutral-900">
                          {user.fullName || t("admin.users.unknownUser")}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-neutral-500" dir="auto">
                          {user.phoneNumber || t("admin.users.noPhone")}
                        </span>
                      </span>
                    </div>
                  </AdminTableCell>
                  <AdminTableCell>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                      <span>
                        <strong>{activity.lessons}</strong>{" "}
                        {t("admin.users.lessons")}
                      </span>
                      <span>
                        <strong>{activity.requests}</strong>{" "}
                        {t("admin.users.requests")}
                      </span>
                      <span>
                        <strong>{activity.transactions}</strong>{" "}
                        {t("admin.users.transactions")}
                      </span>
                    </div>
                  </AdminTableCell>
                  <AdminTableCell>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                        highWarnings
                          ? "bg-rose-50 text-rose-800"
                          : "bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {highWarnings && <Ban size={12} aria-hidden="true" />}
                      {Number(user.warningsCount) || 0}
                      {highWarnings && (
                        <span>{t("admin.users.repeatedWarnings")}</span>
                      )}
                    </span>
                  </AdminTableCell>
                  <AdminTableCell>
                    <AdminStatus value={status || t("admin.users.unknownStatus")} />
                  </AdminTableCell>
                  <AdminTableCell>
                    <div className="flex flex-wrap gap-1.5">
                      {status === "Active" && (
                        <>
                          <Button
                            type="button"
                            size="xsm"
                            variant="secondary"
                            onClick={() =>
                              setSelectedAction({
                                user,
                                nextStatus: "Suspended",
                              })
                            }
                            className="h-8 min-w-0 rounded-lg px-2.5 text-[10px]"
                          >
                            <UserRoundCheck size={13} aria-hidden="true" />
                            {t("admin.users.actions.suspend")}
                          </Button>
                          <Button
                            type="button"
                            size="xsm"
                            variant="ghostSoft"
                            onClick={() =>
                              setSelectedAction({
                                user,
                                nextStatus: "Banned",
                              })
                            }
                            className="h-8 min-w-0 rounded-lg px-2.5 text-[10px] text-error"
                          >
                            <Ban size={13} aria-hidden="true" />
                            {t("admin.users.actions.ban")}
                          </Button>
                        </>
                      )}
                      {(status === "Suspended" || status === "Banned") && (
                        <Button
                          type="button"
                          size="xsm"
                          variant="secondary"
                          onClick={() =>
                            setSelectedAction({
                              user,
                              nextStatus: "Active",
                            })
                          }
                          className="h-8 min-w-0 rounded-lg px-2.5 text-[10px]"
                        >
                          <UserRoundCheck size={13} aria-hidden="true" />
                          {t("admin.users.actions.reactivate")}
                        </Button>
                      )}
                    </div>
                  </AdminTableCell>
                </tr>
              );
            })}
          </AdminTable>

          {usersQuery.isFetching && (
            <p role="status" className="m-0 text-center text-xs text-neutral-500">
              {t("admin.users.refreshing")}
            </p>
          )}
          <Pagination
            page={usersQuery.data?.page || page}
            totalPages={usersQuery.data?.totalPages || 0}
            onPageChange={setPage}
            disabled={usersQuery.isFetching}
          />
        </>
      )}

      {selectedAction && (
        <AdminModal
          title={t("admin.users.confirmTitle", {
            action: getStatusActionLabel(selectedAction.nextStatus, t),
          })}
          onClose={closeAction}
        >
          <form onSubmit={confirmAction}>
            <p className="m-0 rounded-xl bg-neutral-50 px-4 py-3 text-sm leading-6 text-neutral-700">
              {t("admin.users.confirmStatusMessage", {
                name:
                  selectedAction.user.fullName ||
                  `#${selectedAction.user.id}`,
                status: t(`admin.status.${selectedAction.nextStatus}`),
              })}
            </p>
            <AdminField
              label={t("admin.users.newStatus")}
              className="mt-4"
            >
              <div className="pointer-events-none">
                <AdminStatus value={selectedAction.nextStatus} />
              </div>
            </AdminField>
            <AdminModalActions
              onCancel={closeAction}
              cancelText={t("admin.actions.cancel")}
              submitText={t("admin.users.confirmAction")}
              disabled={statusMutation.isPending}
            />
            {statusMutation.isPending && (
              <p role="status" className="mb-0 mt-3 text-end text-xs text-neutral-500">
                {t("admin.users.updating")}
              </p>
            )}
          </form>
        </AdminModal>
      )}
    </main>
  );
}
