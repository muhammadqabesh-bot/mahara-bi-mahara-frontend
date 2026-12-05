import { useState } from "react";
import {
  Check,
  CheckCheck,
  CircleAlert,
  Languages,
  RefreshCw,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { ExperienceLevel, SkillRequestStatus, SkillType, normalizeExperienceLevel, normalizeSkillRequestStatus, normalizeSkillType } from "../../constants/enums";
import {
  useAdminSkillRequests,
  useReviewAdminSkillRequest,
} from "../../hooks/useAdminSkillRequests";
import {
  AdminPageHeader,
  AdminStatus,
  AdminTable,
  AdminTableCell,
} from "../../components/admin/AdminUI";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Pagination from "../../components/ui/Pagination";
import TeacherAvatar from "../../components/ui/TeacherAvatar";
import { translateServerMessage } from "../../utils/translateServerMessage";

const PAGE_LIMIT = 10;

const TABS = [
  { value: "all", status: undefined, labelKey: "admin.skillRequests.filters.all" },
  { value: "1", status: SkillRequestStatus.Pending, labelKey: "admin.status.Pending" },
  { value: "2", status: SkillRequestStatus.Approved, labelKey: "admin.status.Approved" },
  { value: "3", status: SkillRequestStatus.Rejected, labelKey: "admin.status.Rejected" },
];

const EXPERIENCE_LABELS = {
  [ExperienceLevel.Beginner]: "beginner",
  [ExperienceLevel.Intermediate]: "intermediate",
  [ExperienceLevel.Advanced]: "advanced",
  [ExperienceLevel.Expert]: "expert",
};

function formatDate(value, language, unknownDate) {
  if (!value) return unknownDate;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return unknownDate;
  return date.toLocaleDateString(language === "en" ? "en-US" : "ar-SY", {
    dateStyle: "medium",
  });
}

export default function AdminSkillRequests() {
  const { t, i18n } = useTranslation();
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState(null);
  const activeTab = TABS.find((tab) => tab.value === filter) || TABS[0];
  const requestQuery = useAdminSkillRequests({
    ...(activeTab.status !== undefined && { status: activeTab.status }),
    page,
    limit: PAGE_LIMIT,
  });
  const reviewMutation = useReviewAdminSkillRequest();
  const requests = requestQuery.data?.items || [];
  const pagination = requestQuery.data?.pagination || {};

  const changeFilter = (value) => {
    setFilter(value);
    setPage(1);
    setFeedback(null);
  };

  const reviewRequest = async (request, status) => {
    setFeedback(null);
    try {
      await reviewMutation.mutateAsync({ id: request.id, status });
      setFeedback({
        type: "success",
        message: t(
          status === SkillRequestStatus.Approved
            ? "admin.skillRequests.approveSuccess"
            : "admin.skillRequests.rejectSuccess",
          { skill: request.name || t("admin.skillRequests.unnamedSkill") },
        ),
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message
          ? translateServerMessage(error.message, true)
          : t("admin.skillRequests.reviewError"),
      });
    }
  };

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <AdminPageHeader
        title={t("admin.sections.skillRequests")}
        description={t("admin.skillRequests.description")}
      />

      <div
        role="tablist"
        aria-label={t("admin.skillRequests.filtersLabel")}
        className="flex flex-wrap gap-2"
      >
        {TABS.map(({ value, labelKey }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={filter === value}
            onClick={() => changeFilter(value)}
            className={`min-h-9 rounded-full px-4 text-xs font-extrabold transition focus-visible:outline-2 focus-visible:outline-primary-600 ${
              filter === value
                ? "bg-primary-700 text-white"
                : "border border-neutral-200 bg-white text-neutral-600 hover:bg-primary-50"
            }`}
          >
            {t(labelKey)}
          </button>
        ))}
      </div>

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

      {requestQuery.isPending ? (
        <Card className="px-5 py-10 text-center">
          <p role="status" className="m-0 text-sm font-semibold text-neutral-600">
            {t("admin.skillRequests.loading")}
          </p>
        </Card>
      ) : requestQuery.isError ? (
        <Card className="flex flex-col items-center gap-3 px-5 py-10 text-center">
          <CircleAlert size={22} className="text-error" aria-hidden="true" />
          <p role="alert" className="m-0 text-sm font-semibold text-rose-800">
            {t("admin.skillRequests.loadError", {
              message: translateServerMessage(requestQuery.error.message, true),
            })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => requestQuery.refetch()}
            className="rounded-xl"
          >
            <RefreshCw size={14} aria-hidden="true" />
            {t("admin.skillRequests.retry")}
          </Button>
        </Card>
      ) : (
        <>
          <div className="relative">
            <AdminTable
              columns={[
                t("admin.skillRequests.skill"),
                t("admin.skillRequests.requester"),
                t("admin.skillRequests.type"),
                t("admin.skillRequests.experience"),
                t("admin.skillRequests.hourlyRate"),
                t("admin.table.date"),
                t("admin.table.status"),
                t("admin.table.actions"),
              ]}
              empty={!requests.length}
              emptyText={t("admin.skillRequests.empty")}
            >
              {requests.map((request) => {
                const requestStatus = normalizeSkillRequestStatus(request.status);
                const isPending = requestStatus === "Pending";
                const skillType = normalizeSkillType(request.type);
                const isOffer =
                  skillType === "OFFER" ||
                  Number(request.type) === SkillType.OFFER;
                const experienceLevel = normalizeExperienceLevel(
                  request.experienceLevel,
                );
                const user = request.user || {};
                const userName =
                  user.fullName ||
                  user.name ||
                  t("admin.skillRequests.unknownUser");
                const statusValue =
                  requestStatus ||
                  t("admin.skillRequests.unknownStatus");
                const actionPending =
                  reviewMutation.isPending &&
                  String(reviewMutation.variables?.id) === String(request.id);

                return (
                  <tr key={request.id}>
                    <AdminTableCell className="max-w-[22rem]">
                      <span className="block font-extrabold text-neutral-900">
                        {request.name || t("admin.skillRequests.unnamedSkill")}
                      </span>
                      {request.description && (
                        <span className="mt-1 block text-xs leading-5 text-neutral-500">
                          {request.description}
                        </span>
                      )}
                    </AdminTableCell>
                    <AdminTableCell>
                      <div className="flex min-w-36 items-center gap-2.5">
                        <TeacherAvatar
                          src={user.profileImage}
                          name={userName}
                          className="h-8 w-8 rounded-full object-cover text-xs"
                        />
                        <span className="font-bold text-neutral-900">
                          {userName}
                        </span>
                      </div>
                    </AdminTableCell>
                    <AdminTableCell>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-2.5 py-1 text-[10px] font-bold text-primary-800">
                        <Languages size={13} aria-hidden="true" />
                        {skillType
                          ? t(`admin.skillRequests.types.${skillType}`)
                          : t("admin.skillRequests.unknownType")}
                      </span>
                    </AdminTableCell>
                    <AdminTableCell>
                      {experienceLevel
                        ? t(
                            `admin.skillRequests.experienceLevels.${EXPERIENCE_LABELS[ExperienceLevel[experienceLevel]]}`,
                          )
                        : t("admin.skillRequests.unknownExperience")}
                    </AdminTableCell>
                    <AdminTableCell className="whitespace-nowrap">
                      {isOffer &&
                      Number.isFinite(Number(request.hourlyRate)) ? (
                        <span className="font-bold text-neutral-800">
                          {Number(request.hourlyRate).toLocaleString(
                            i18n.language === "en" ? "en-US" : "ar-SY",
                          )}{" "}
                          SYP
                        </span>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </AdminTableCell>
                    <AdminTableCell className="whitespace-nowrap text-xs">
                      {formatDate(
                        request.createdAt,
                        i18n.language,
                        t("admin.skillRequests.unknownDate"),
                      )}
                    </AdminTableCell>
                    <AdminTableCell>
                      <AdminStatus value={statusValue} />
                    </AdminTableCell>
                    <AdminTableCell>
                      {isPending ? (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            size="xsm"
                            variant="secondary"
                            disabled={reviewMutation.isPending}
                            onClick={() =>
                              reviewRequest(
                                request,
                                SkillRequestStatus.Approved,
                              )
                            }
                            className="h-8 min-w-0 rounded-lg px-2.5 text-[10px]"
                          >
                            {actionPending &&
                            reviewMutation.variables?.status ===
                              SkillRequestStatus.Approved ? (
                              <span
                                className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent"
                                aria-hidden="true"
                              />
                            ) : (
                              <Check size={13} aria-hidden="true" />
                            )}
                            {t("admin.skillRequests.approve")}
                          </Button>
                          <Button
                            type="button"
                            size="xsm"
                            variant="outline"
                            disabled={reviewMutation.isPending}
                            onClick={() =>
                              reviewRequest(
                                request,
                                SkillRequestStatus.Rejected,
                              )
                            }
                            className="h-8 min-w-0 rounded-lg border-rose-200 px-2.5 text-[10px] text-rose-700 hover:bg-rose-50"
                          >
                            {actionPending &&
                            reviewMutation.variables?.status ===
                              SkillRequestStatus.Rejected ? (
                              <span
                                className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent"
                                aria-hidden="true"
                              />
                            ) : (
                              <X size={13} aria-hidden="true" />
                            )}
                            {t("admin.skillRequests.reject")}
                          </Button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-neutral-500">
                          <CheckCheck size={13} aria-hidden="true" />
                          {t("admin.skillRequests.processed")}
                        </span>
                      )}
                    </AdminTableCell>
                  </tr>
                );
              })}
            </AdminTable>
            {requestQuery.isFetching && (
              <span
                role="status"
                className="absolute end-3 top-3 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-neutral-500 shadow-sm"
              >
                {t("admin.skillRequests.refreshing")}
              </span>
            )}
          </div>
          <Pagination
            page={Number(pagination.page) || page}
            totalPages={Number(pagination.totalPages) || 1}
            onPageChange={setPage}
            disabled={requestQuery.isFetching}
          />
        </>
      )}

      <p className="m-0 rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-xs leading-5 text-sky-900">
        {t("admin.skillRequests.approvalNotice")}
      </p>
    </main>
  );
}
