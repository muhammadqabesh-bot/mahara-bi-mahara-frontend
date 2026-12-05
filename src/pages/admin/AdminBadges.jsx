import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  Award,
  BadgeCheck,
  CheckCheck,
  RotateCcw,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  AVAILABLE_BADGES_QUERY_KEY,
  getAllBadges,
} from "../../api/adminBadges.api";
import { getAdminUsers } from "../../api/adminUsers.api";
import {
  useAdminBadges,
  useAwardUserBadge,
  useRevokeUserBadge,
} from "../../hooks/useAdminBadges";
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
import { translateServerMessage } from "../../utils/translateServerMessage";

const EMPTY_FORM = { userId: "", badgeId: "" };
const EMPTY_BADGES = [];

function formatDate(value, language, unknownDate) {
  if (!value) return unknownDate;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return unknownDate;
  return date.toLocaleString(language === "en" ? "en-US" : "ar-SY", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getUserLabel(badge, unknownUser) {
  return (
    badge.user?.fullName ||
    badge.user?.name ||
    badge.userName ||
    (badge.userId ? `#${badge.userId}` : unknownUser)
  );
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

export default function AdminBadges() {
  const { t, i18n } = useTranslation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState(null);
  const usersQuery = useQuery({
    queryKey: ["admin", "users", { page: 1, pageSize: 100 }],
    queryFn: async ({ signal }) =>
      getUsersList(await getAdminUsers({ page: 1, pageSize: 100 }, signal)),
    enabled: dialogOpen,
  });
  const availableBadgesQuery = useQuery({
    queryKey: AVAILABLE_BADGES_QUERY_KEY,
    queryFn: ({ signal }) => getAllBadges(signal),
    enabled: dialogOpen,
  });
  const badgesQuery = useAdminBadges();
  const awardMutation = useAwardUserBadge();
  const revokeMutation = useRevokeUserBadge();
  const badges = badgesQuery.data ?? EMPTY_BADGES;
  const activeBadges = badges.filter((badge) => badge.revokedAt === null);
  const badgeSummaries = Array.from(
    badges.reduce((summary, badge) => {
      const id = String(badge.badgeId);
      const current = summary.get(id) || {
        badgeId: badge.badgeId,
        badgeName: badge.badgeName || `#${badge.badgeId}`,
        activeCount: 0,
      };
      if (badge.revokedAt === null) {
        current.activeCount += 1;
      }
      summary.set(id, current);
      return summary;
    }, new Map()).values(),
  );

  const closeDialog = () => {
    setDialogOpen(false);
    setForm(EMPTY_FORM);
  };

  const awardBadge = async (event) => {
    event.preventDefault();
    setFeedback(null);
    const userId = Number(form.userId);
    const badgeId = Number(form.badgeId);
    if (!Number.isInteger(userId) || userId <= 0 || !Number.isInteger(badgeId) || badgeId <= 0) {
      setFeedback({
        type: "error",
        message: t("admin.badges.formError"),
      });
      return;
    }

    try {
      const awardedBadge = await awardMutation.mutateAsync({ userId, badgeId });
      const badgeName =
        awardedBadge.badgeName ||
        availableBadgesQuery.data?.find(
          (badge) => Number(badge.id) === badgeId,
        )?.name ||
        `#${badgeId}`;
      setFeedback({
        type: "success",
        message: t("admin.badges.awardSuccess", {
          badge: badgeName,
        }),
      });
      closeDialog();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message
          ? translateServerMessage(error.message, true)
          : t("admin.badges.awardError"),
      });
    }
  };

  const revokeBadge = async (badge) => {
    setFeedback(null);
    try {
      const revokedBadge = await revokeMutation.mutateAsync({
        userBadgeId: badge.userBadgeId,
      });
      setFeedback({
        type: "success",
        message: t("admin.badges.revokeSuccess", {
          badge: revokedBadge.badgeName || badge.badgeName,
        }),
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message
          ? translateServerMessage(error.message, true)
          : t("admin.badges.revokeError"),
      });
    }
  };
  const selectedBadge = availableBadgesQuery.data?.find(
    (badge) => Number(badge.id) === Number(form.badgeId),
  );
  const optionsLoading = usersQuery.isPending || availableBadgesQuery.isPending;
  const optionsError = usersQuery.error || availableBadgesQuery.error;
  const validFormSelection =
    Number.isInteger(Number(form.userId)) &&
    Number(form.userId) > 0 &&
    usersQuery.data?.some((user) => Number(user.id) === Number(form.userId)) &&
    Number.isInteger(Number(form.badgeId)) &&
    Number(form.badgeId) > 0 &&
    availableBadgesQuery.data?.some(
      (badge) => Number(badge.id) === Number(form.badgeId),
    );

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <AdminPageHeader
        title={t("admin.sections.badges")}
        description={t("admin.badges.description")}
        action={
          <AdminActionButton
            onClick={() => {
              setFeedback(null);
              setDialogOpen(true);
            }}
          >
            {t("admin.badges.grantBadge")}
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
            <AlertCircle size={17} className="mt-1 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCheck size={17} className="mt-1 shrink-0" aria-hidden="true" />
          )}
          <p className="m-0">{feedback.message}</p>
        </div>
      )}

      {badgesQuery.isPending ? (
        <Card className="px-5 py-10 text-center">
          <p role="status" className="m-0 text-sm font-semibold text-neutral-600">
            {t("admin.badges.loading")}
          </p>
        </Card>
      ) : badgesQuery.isError && !badgesQuery.data ? (
        <Card className="flex flex-col items-center gap-3 px-5 py-10 text-center">
          <AlertCircle size={22} className="text-error" aria-hidden="true" />
          <p role="alert" className="m-0 text-sm font-semibold text-rose-800">
            {t("admin.badges.loadError", {
              message: translateServerMessage(badgesQuery.error.message, true),
            })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => badgesQuery.refetch()}
            className="rounded-xl"
          >
            <RotateCcw size={14} aria-hidden="true" />
            {t("admin.badges.retry")}
          </Button>
        </Card>
      ) : (
        <>
          {badgesQuery.isError && (
            <p role="alert" className="m-0 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900">
              {t("admin.badges.refreshError", {
                message: translateServerMessage(badgesQuery.error.message, true),
              })}
            </p>
          )}
          {badgeSummaries.length > 0 && (
            <section
              aria-label={t("admin.badges.activeBadges")}
              className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
            >
              {badgeSummaries.map((badge) => (
                <div
                  key={badge.badgeId}
                  className="flex items-center gap-3 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-50 text-accent-700">
                    <Award size={18} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-extrabold text-neutral-800">
                      {badge.badgeName}
                    </span>
                    <span className="mt-1 block text-[10px] text-neutral-500">
                      {t("admin.badges.grantedCount", {
                        count: badge.activeCount,
                      })}
                    </span>
                  </span>
                </div>
              ))}
            </section>
          )}

          <section aria-labelledby="admin-active-badges">
            <div className="mb-3 flex items-center gap-2">
              <BadgeCheck size={17} className="text-primary-600" aria-hidden="true" />
              <h2
                id="admin-active-badges"
                className="m-0 text-base font-extrabold text-primary-900"
              >
                {t("admin.badges.currentlyGranted")}
              </h2>
            </div>
            <AdminTable
              columns={[
                t("admin.table.user"),
                t("admin.badges.badge"),
                t("admin.badges.descriptionLabel"),
                t("admin.badges.grantedAt"),
                t("admin.table.actions"),
              ]}
              empty={!activeBadges.length}
              emptyText={t("admin.badges.noActiveBadges")}
            >
              {activeBadges.map((badge) => (
                <tr key={badge.userBadgeId}>
                  <AdminTableCell>
                    <span className="font-bold text-neutral-900">
                      {getUserLabel(
                        badge,
                        t("admin.badges.unknownUser"),
                      )}
                    </span>
                  </AdminTableCell>
                  <AdminTableCell>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-2.5 py-1 text-[10px] font-bold text-accent-800">
                      <Award size={13} aria-hidden="true" />
                      {badge.badgeName || `#${badge.badgeId}`}
                    </span>
                  </AdminTableCell>
                  <AdminTableCell className="max-w-[22rem] text-xs leading-5 text-neutral-500">
                    {badge.badgeDescription || "—"}
                  </AdminTableCell>
                  <AdminTableCell className="whitespace-nowrap text-xs">
                    {formatDate(
                      badge.awardedAt,
                      i18n.language,
                      t("admin.badges.unknownDate"),
                    )}
                  </AdminTableCell>
                  <AdminTableCell>
                    {badge.revokedAt === null ? (
                      <Button
                        type="button"
                        size="xsm"
                        variant="outline"
                        disabled={revokeMutation.isPending}
                        onClick={() => revokeBadge(badge)}
                        className="h-8 min-w-0 rounded-lg border-rose-200 px-2.5 text-[10px] text-rose-700 hover:bg-rose-50"
                      >
                        {revokeMutation.isPending &&
                        String(revokeMutation.variables?.userBadgeId) ===
                          String(badge.userBadgeId) ? (
                          <span
                            className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent"
                            aria-hidden="true"
                          />
                        ) : (
                          <RotateCcw size={13} aria-hidden="true" />
                        )}
                        {t("admin.badges.revoke")}
                      </Button>
                    ) : (
                      <span className="inline-flex flex-col items-start gap-1">
                        <AdminStatus value="Revoked" />
                        <time className="text-[10px] text-neutral-500">
                          {formatDate(
                            badge.revokedAt,
                            i18n.language,
                            t("admin.badges.unknownDate"),
                          )}
                        </time>
                      </span>
                    )}
                  </AdminTableCell>
                </tr>
              ))}
            </AdminTable>
          </section>

          <section aria-labelledby="admin-badge-history">
            <div className="mb-3 flex items-center gap-2">
              <RotateCcw size={16} className="text-neutral-500" aria-hidden="true" />
              <h2
                id="admin-badge-history"
                className="m-0 text-base font-extrabold text-primary-900"
              >
                {t("admin.badges.history")}
              </h2>
            </div>
            <AdminTable
              columns={[
                t("admin.table.user"),
                t("admin.badges.badge"),
                t("admin.badges.descriptionLabel"),
                t("admin.table.actions"),
                t("admin.badges.actionDate"),
              ]}
              empty={!badges.length}
              emptyText={t("admin.badges.emptyHistory")}
            >
              {badges.map((badge) => (
                <tr key={badge.userBadgeId}>
                  <AdminTableCell>
                    <span className="font-bold text-neutral-900">
                      {getUserLabel(
                        badge,
                        t("admin.badges.unknownUser"),
                      )}
                    </span>
                  </AdminTableCell>
                  <AdminTableCell>
                    {badge.badgeName || `#${badge.badgeId}`}
                  </AdminTableCell>
                  <AdminTableCell className="max-w-[22rem] text-xs leading-5 text-neutral-500">
                    {badge.badgeDescription || "—"}
                  </AdminTableCell>
                  <AdminTableCell>
                    <AdminStatus
                      value={
                        badge.revokedAt === null
                          ? "Granted"
                          : "Revoked"
                      }
                    />
                  </AdminTableCell>
                  <AdminTableCell className="whitespace-nowrap text-xs">
                    {formatDate(
                      badge.revokedAt || badge.awardedAt,
                      i18n.language,
                      t("admin.badges.unknownDate"),
                    )}
                  </AdminTableCell>
                </tr>
              ))}
            </AdminTable>
          </section>
        </>
      )}

      {dialogOpen && (
        <AdminModal
          title={t("admin.badges.grantModalTitle")}
          onClose={closeDialog}
        >
          <form onSubmit={awardBadge}>
            <div className="space-y-4">
              <AdminField
                label={t("admin.badges.userId")}
                hint={t("admin.badges.userIdHint")}
              >
                <select
                  required
                  value={form.userId}
                  className={adminControlClass}
                  disabled={
                    optionsLoading ||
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
              <AdminField label={t("admin.badges.badge")}>
                <select
                  required
                  value={form.badgeId}
                  className={adminControlClass}
                  disabled={
                    optionsLoading ||
                    Boolean(availableBadgesQuery.error) ||
                    !(availableBadgesQuery.data?.length > 0)
                  }
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      badgeId: Number(event.target.value) || "",
                    }))
                  }
                >
                  <option value="">{t("admin.forms.selectBadge")}</option>
                  {(availableBadgesQuery.data || []).map((badge) => (
                    <option key={badge.id} value={badge.id}>
                      {badge.name}
                    </option>
                  ))}
                </select>
                {selectedBadge?.description && (
                  <span className="mt-1.5 block text-[10px] leading-5 text-neutral-500">
                    {selectedBadge.description}
                  </span>
                )}
              </AdminField>
            </div>
            {optionsLoading && (
              <p role="status" className="mb-0 mt-3 text-xs text-neutral-500">
                {t("admin.badges.optionsLoading")}
              </p>
            )}
            {optionsError && (
              <p role="alert" className="mb-0 mt-3 text-xs font-bold text-error">
                {t("admin.badges.optionsError", {
                  message: translateServerMessage(optionsError.message, true),
                })}
              </p>
            )}
            {!optionsLoading && !optionsError && usersQuery.data?.length === 0 && (
              <p className="mb-0 mt-3 text-xs text-neutral-500">
                {t("admin.badges.noUsers")}
              </p>
            )}
            {!optionsLoading &&
              !optionsError &&
              availableBadgesQuery.data?.length === 0 && (
                <p className="mb-0 mt-3 text-xs text-neutral-500">
                  {t("admin.badges.noAvailableBadges")}
                </p>
              )}
            <AdminModalActions
              onCancel={closeDialog}
              cancelText={t("admin.actions.cancel")}
              submitText={t("admin.badges.grantBadge")}
              disabled={
                awardMutation.isPending ||
                optionsLoading ||
                Boolean(optionsError) ||
                !validFormSelection
              }
            />
          </form>
        </AdminModal>
      )}
    </main>
  );
}
