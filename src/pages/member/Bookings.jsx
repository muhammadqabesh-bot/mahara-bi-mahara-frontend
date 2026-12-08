import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Modal from "../../components/ui/Modal";
import Pagination from "../../components/ui/Pagination";
import BookingsHeader from "../../components/bookings/BookingsHeader";
import CreateLessonModal from "../../components/bookings/CreateLessonModal";
import DisputeLessonModal from "../../components/bookings/DisputeLessonModal";
import BusyScheduleCalendar from "../../components/schedule/BusyScheduleCalendar";
import LessonCard from "../../components/bookings/LessonCard";
import LessonDetailsModal from "../../components/bookings/LessonDetailsModal";
import ReviewLessonModal from "../../components/bookings/ReviewLessonModal";
import {
  BOOKING_STATUSES,
  canConfirmLessonCompletion,
  formatMoney,
} from "../../components/bookings/bookingUtils";
import useDashboardStats from "../../hooks/useDashboardStats";
import {
  useAcceptLesson,
  useCancelLesson,
  useConfirmLessonCompletion,
  useCreateLesson,
  useMyLessons,
  useRescheduleLesson,
} from "../../hooks/useLessons";
import { useCreateReview } from "../../hooks/useReviews";
import { useOpenLessonDispute } from "../../hooks/useDisputes";
import { useMyConnectRequests } from "../../hooks/useConnectRequests";
import { useProfile } from "../../hooks/useProfile";
import { useAuth } from "../../hooks/useAuth";
import { translateServerMessage } from "../../utils/translateServerMessage";

const PAGE_LIMIT = 10;

function responseData(response) {
  return response?.data ?? response;
}

function responseMessage(response, fallback) {
  const message = responseData(response)?.message;
  return message ? translateServerMessage(message, false) : fallback;
}

function toLocalDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function Bookings() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [role, setRole] = useState("learner");
  const [activeStatus, setActiveStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState(null);
  const [reviewedLessonIds, setReviewedLessonIds] = useState(() => new Set());
  const dashboardStats = useDashboardStats();
  const lessonsQuery = useMyLessons({
    role: role === "teacher" ? "Teacher" : "Learner",
    category: activeStatus,
    page,
    limit: PAGE_LIMIT,
  });
  const acceptMutation = useAcceptLesson();
  const confirmMutation = useConfirmLessonCompletion();
  const createMutation = useCreateLesson();
  const cancelMutation = useCancelLesson();
  const rescheduleMutation = useRescheduleLesson();
  const reviewMutation = useCreateReview();
  const openDisputeMutation = useOpenLessonDispute();
  const acceptedRequestsQuery = useMyConnectRequests(
    { direction: "received", page: 1, limit: 100 },
    { enabled: dialog?.type === "create" },
  );
  const profileQuery = useProfile({
    enabled:
      dialog?.type === "create" || dialog?.type === "busy-schedule",
  });
  const currentUserId =
    (profileQuery.data?.source === "api"
      ? profileQuery.data.profile?.id
      : null) ??
    user?.id ??
    user?.Id ??
    user?.userId ??
    user?.UserId;

  const lessons = lessonsQuery.data?.items || [];
  const acceptedRequests = (acceptedRequestsQuery.data?.items || []).filter(
    (request) => request.status === "Accepted" || request.status === "InProgress",
  );
  const teachingSkills =
    profileQuery.data?.source === "api"
      ? (profileQuery.data.profile?.offerSkills || [])
          .map((skill) => ({
            id: Number(skill.skillId),
            name: skill.skillName || "",
            hourlyRate: Number(skill.hourlyRate) || 0,
          }))
          .filter((skill) => Number.isInteger(skill.id) && skill.id > 0)
      : [];
  const teachingSkillsError =
    profileQuery.data?.source === "mock"
      ? translateServerMessage(
          profileQuery.data.fallbackMessage,
          true,
        )
      : "";
  const pagination = lessonsQuery.data?.pagination;
  const counts = lessonsQuery.data?.counts || {};
  const statusCounts = {
    pending: counts.pending ?? 0,
    upcoming: counts.upcoming ?? 0,
    awaitingCompletion: counts.awaitingCompletion ?? 0,
    completed: counts.completed ?? 0,
    disputedOrCancelled: counts.disputedOrCancelled ?? 0,
  };
  const availableBalance = Number(dashboardStats.data?.availableBalance) || 0;
  const reservedBalance =
    Number(
      dashboardStats.data?.heldBalance ??
        dashboardStats.data?.reservedBalance,
    ) || 0;
  const isActionPending =
    acceptMutation.isPending ||
    confirmMutation.isPending ||
    cancelMutation.isPending ||
    rescheduleMutation.isPending ||
    openDisputeMutation.isPending;

  const updateNotice = (message, type = "success") =>
    setNotice({ message, type });

  const runLessonAction = async (booking) => {
    if (booking.status === "pending" && booking.role !== "learner") return;

    try {
      if (booking.status === "pending") {
        const result = await acceptMutation.mutateAsync(booking.id);
        const data = responseData(result);
        if (Number.isFinite(Number(data?.balance?.availableBalance))) {
          queryClient.setQueryData(["wallet", "dashboard"], (current) =>
            current
              ? {
                  ...current,
                  availableBalance: Number(data.balance.availableBalance),
                }
              : current,
          );
        }
        updateNotice(
          responseMessage(
            result,
            t("bookings.bookingAcceptedFeedback", {
              amount: formatMoney(booking.totalPrice),
            }),
          ),
        );
        setActiveStatus("upcoming");
        setPage(1);
      } else if (canConfirmLessonCompletion(booking)) {
        const result = await confirmMutation.mutateAsync(booking.id);
        const data = responseData(result);
        const fallback = data?.completed
          ? t("bookings.bothConfirmedFeedback")
          : data?.waitingForOtherParty
            ? t("bookings.confirmationSavedFeedback")
            : t("bookings.confirmationSavedFeedback");
        updateNotice(responseMessage(result, fallback));
        if (data?.completed) {
          setActiveStatus("completed");
          setPage(1);
        }
      }
      setDialog(null);
    } catch (error) {
      const errorMessage = translateServerMessage(error.message, true);
      updateNotice(errorMessage, "error");
      setDialog((current) =>
        current?.type === "details"
          ? { ...current, actionError: errorMessage }
          : current,
      );
    }
  };

  const openDispute = (booking) => {
    setDialog({
      type: "dispute",
      booking,
      value: {
        description: "",
      },
    });
  };

  const submitDispute = async (event) => {
    event.preventDefault();
    const { booking, value } = dialog;
    const description = value.description.trim();
    if (!description || description.length > 1000) {
      setDialog((current) =>
        current?.type === "dispute"
          ? { ...current, actionError: t("bookings.invalidDisputeDescription") }
          : current,
      );
      return;
    }

    try {
      const result = await openDisputeMutation.mutateAsync({
        lessonId: booking.id,
        description,
      });
      setDialog(null);
      updateNotice(
        result.feedbackMessage || t("bookings.disputeOpenedFeedback"),
      );
    } catch (error) {
      setDialog((current) =>
        current?.type === "dispute"
          ? {
              ...current,
              actionError: translateServerMessage(error.message, true),
            }
          : current,
      );
    }
  };

  const submitReview = async (event) => {
    event.preventDefault();
    const { booking, value } = dialog;
    try {
      await reviewMutation.mutateAsync({
        lessonId: booking.id,
        payload: {
          rating: Number(value.rating),
          comment: value.comment,
        },
      });
      setReviewedLessonIds((current) =>
        new Set(current).add(String(booking.id)),
      );
      setDialog(null);
      updateNotice(t("bookings.reviewSavedFeedback"));
    } catch (error) {
      setDialog((current) =>
        current?.type === "review"
          ? {
              ...current,
              actionError: translateServerMessage(error.message, true),
            }
          : current,
      );
    }
  };

  const submitNewLesson = async (event) => {
    event.preventDefault();
    const { value } = dialog;
    const connectRequestId = Number(value.connectRequestId);
    const skillId = Number(value.skillId);
    const durationHours = Number(value.durationHours);
    const lessonDate = new Date(value.startsAt);
    if (
      !Number.isInteger(connectRequestId) ||
      connectRequestId <= 0 ||
      !Number.isInteger(skillId) ||
      skillId <= 0 ||
      !Number.isFinite(durationHours) ||
      durationHours <= 0 ||
      Number.isNaN(lessonDate.getTime()) ||
      lessonDate <= new Date()
    ) {
      setDialog((current) =>
        current?.type === "create"
          ? {
              ...current,
              actionError: t("bookings.invalidLessonDetails"),
            }
          : current,
      );
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        connectRequestId,
        skillId,
        lessonDate: lessonDate.toISOString(),
        durationHours,
      });
      setDialog(null);
      setRole("teacher");
      setActiveStatus("pending");
      setPage(1);
      updateNotice(
        responseMessage(result, t("bookings.lessonCreatedFeedback")),
      );
    } catch (error) {
      const errorMessage = translateServerMessage(error.message, true);
      updateNotice(errorMessage, "error");
      setDialog((current) =>
        current?.type === "create"
          ? { ...current, actionError: errorMessage }
          : current,
      );
    }
  };

  const submitReschedule = async (event) => {
    event.preventDefault();
    const { booking, value } = dialog;
    const lessonDate = new Date(value.startsAt);
    const durationHours = Number(value.durationHours);
    if (
      Number.isNaN(lessonDate.getTime()) ||
      !Number.isFinite(durationHours) ||
      durationHours <= 0
    ) {
      updateNotice(t("bookings.invalidLessonDetails"), "error");
      return;
    }
    try {
      const result = await rescheduleMutation.mutateAsync({
        lessonId: booking.id,
        payload: {
          lessonDate: lessonDate.toISOString(),
          durationHours,
        },
      });
      setDialog(null);
      updateNotice(
        responseMessage(result, t("bookings.lessonRescheduledFeedback")),
      );
    } catch (error) {
      const errorMessage = translateServerMessage(error.message, true);
      updateNotice(errorMessage, "error");
      setDialog((current) =>
        current?.type === "reschedule"
          ? { ...current, actionError: errorMessage }
          : current,
      );
    }
  };

  const cancelLesson = async () => {
    const booking = dialog.booking;
    try {
      const result = await cancelMutation.mutateAsync(booking.id);
      setDialog(null);
      updateNotice(
        responseMessage(result, t("bookings.lessonCancelledFeedback")),
      );
    } catch (error) {
      const errorMessage = translateServerMessage(error.message, true);
      updateNotice(errorMessage, "error");
      setDialog((current) =>
        current?.type === "cancel"
          ? { ...current, actionError: errorMessage }
          : current,
      );
    }
  };

  const setDialogValue = (update) => {
    setDialog((current) => ({
      ...current,
      value:
        typeof update === "function" ? update(current.value) : update,
      actionError: "",
    }));
  };

  return (
    <main
      className="min-h-[calc(100dvh-76px)] bg-neutral-50 py-7 sm:py-9"
      dir={i18n.dir()}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <BookingsHeader
          role={role}
          onRoleChange={(nextRole) => {
            setRole(nextRole);
            setPage(1);
          }}
          activeStatus={activeStatus}
          onStatusChange={(nextStatus) => {
            setActiveStatus(nextStatus);
            setPage(1);
          }}
          statusCounts={statusCounts}
          availableBalance={availableBalance}
          reservedBalance={reservedBalance}
          onViewSchedule={() => setDialog({ type: "busy-schedule" })}
          onCreate={() =>
            setDialog({
              type: "create",
              value: {
                connectRequestId: "",
                skillId: "",
                startsAt: "",
                durationHours: "1",
              },
            })
          }
        />

        {notice && (
          <div
            role={notice.type === "error" ? "alert" : "status"}
            className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm leading-6 ${
              notice.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-900"
                : notice.type === "info"
                  ? "border-sky-200 bg-sky-50 text-sky-900"
                  : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {notice.type === "error" ? null : (
              <CheckCircle2
                size={17}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />
            )}
            {notice.message}
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label={t("bookings.closeAlert")}
              className="ms-auto text-current opacity-70 hover:opacity-100"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-lg font-extrabold text-primary-800">
            {t(
              BOOKING_STATUSES.find((status) => status.id === activeStatus)
                ?.labelKey,
            )}
          </h2>
          <p className="m-0 text-xs text-neutral-500">
            {role === "teacher"
              ? t("bookings.showTeacherLessons")
              : t("bookings.showLearnerLessons")}
            {" • "}
            {t("bookings.lessonCount", {
              count: pagination?.total ?? lessons.length,
            })}
          </p>
        </div>

        {lessonsQuery.isPending ? (
          <Card className="px-5 py-12 text-center">
            <p className="m-0 text-sm font-semibold text-neutral-600">
              {t("bookings.loading")}
            </p>
          </Card>
        ) : lessonsQuery.isError ? (
          <Card className="px-5 py-10 text-center">
            <p role="alert" className="m-0 text-sm font-semibold text-rose-800">
              {t("bookings.loadError", {
                message: translateServerMessage(
                  lessonsQuery.error.message,
                  true,
                ),
              })}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => lessonsQuery.refetch()}
              className="mt-4"
            >
              {t("bookings.retry")}
            </Button>
          </Card>
        ) : lessons.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {lessons.map((booking) => (
              <LessonCard
                key={booking.id}
                booking={booking}
                isReviewed={reviewedLessonIds.has(String(booking.id))}
                isActionPending={isActionPending}
                onDetails={(selected) =>
                  setDialog({
                    type: "details",
                    booking: selected,
                    actionError: "",
                  })
                }
                onAction={runLessonAction}
                onDispute={openDispute}
                onCancelLesson={(selected) =>
                  setDialog({ type: "cancel", booking: selected, actionError: "" })
                }
                onReschedule={(selected) =>
                  setDialog({
                    type: "reschedule",
                    booking: selected,
                    value: {
                      startsAt: toLocalDateTime(selected.startsAt),
                      durationHours: String(selected.durationHours || 1),
                    },
                  })
                }
                onReview={(selected) =>
                  setDialog({
                    type: "review",
                    booking: selected,
                    value: { rating: 0, comment: "" },
                  })
                }
              />
            ))}
          </div>
        ) : (
          <Card className="px-5 py-12 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-700">
              <CalendarDays size={25} aria-hidden="true" />
            </span>
            <h3 className="mb-0 mt-4 text-base font-bold text-primary-800">
              {t("bookings.emptyTitle", {
                status: t(
                  BOOKING_STATUSES.find((item) => item.id === activeStatus)
                    ?.labelKey,
                ),
              })}
            </h3>
            <p className="mb-0 mt-2 text-sm text-neutral-500">
              {t("bookings.emptyDescription")}
            </p>
          </Card>
        )}

        {!lessonsQuery.isError && (
          <Pagination
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            onPageChange={setPage}
            disabled={lessonsQuery.isFetching}
          />
        )}
      </div>

      {dialog?.type === "details" && (
        <LessonDetailsModal
          booking={dialog.booking}
          actionError={dialog.actionError}
          isActionPending={isActionPending}
          onClose={() => setDialog(null)}
          onAction={runLessonAction}
          onDispute={openDispute}
          onCancelLesson={(booking) =>
            setDialog({ type: "cancel", booking, actionError: "" })
          }
          onReschedule={(booking) =>
            setDialog({
              type: "reschedule",
              booking,
              value: {
                startsAt: toLocalDateTime(booking.startsAt),
                durationHours: String(booking.durationHours || 1),
              },
            })
          }
        />
      )}
      {dialog?.type === "busy-schedule" && (
        <Modal onClose={() => setDialog(null)} size="lg">
          <Modal.Header>{t("bookings.mySchedule")}</Modal.Header>
          <Modal.Body>
            <BusyScheduleCalendar
              userId={currentUserId}
              title={t("busySchedule.title")}
            />
          </Modal.Body>
        </Modal>
      )}
      {dialog?.type === "cancel" && (
        <Modal onClose={() => setDialog(null)} size="sm">
          <Modal.Header>{t("bookings.cancelLessonTitle")}</Modal.Header>
          <Modal.Body>
            {dialog.actionError && (
              <p role="alert" className="m-0 mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-900">
                {dialog.actionError}
              </p>
            )}
            <p className="m-0 text-sm leading-6 text-neutral-600">
              {t("bookings.cancelLessonPrompt", {
                skill: dialog.booking.skillName,
              })}
            </p>
          </Modal.Body>
          <Modal.Footer>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDialog(null)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={cancelMutation.isPending}
              onClick={cancelLesson}
            >
              {t("bookings.cancelLesson")}
            </Button>
          </Modal.Footer>
        </Modal>
      )}
      {(dialog?.type === "create" || dialog?.type === "reschedule") && (
        <CreateLessonModal
          mode={dialog.type}
          value={dialog.value}
          error={dialog.actionError}
          requests={acceptedRequests}
          requestsLoading={acceptedRequestsQuery.isPending}
          requestsError={acceptedRequestsQuery.isError
            ? translateServerMessage(
                acceptedRequestsQuery.error.message,
                true,
              )
            : ""}
          skills={teachingSkills}
          skillsLoading={profileQuery.isPending}
          skillsError={teachingSkillsError}
          isPending={
            dialog.type === "create"
              ? createMutation.isPending
              : rescheduleMutation.isPending
          }
          onChange={setDialogValue}
          onClose={() => setDialog(null)}
          onSubmit={
            dialog.type === "create" ? submitNewLesson : submitReschedule
          }
        />
      )}
      {dialog?.type === "review" && (
        <ReviewLessonModal
          booking={dialog.booking}
          value={dialog.value}
          error={dialog.actionError}
          isPending={reviewMutation.isPending}
          onChange={setDialogValue}
          onClose={() => setDialog(null)}
          onSubmit={submitReview}
        />
      )}
      {dialog?.type === "dispute" && (
        <DisputeLessonModal
          booking={dialog.booking}
          value={dialog.value}
          error={dialog.actionError}
          isPending={openDisputeMutation.isPending}
          onChange={setDialogValue}
          onClose={() => setDialog(null)}
          onSubmit={submitDispute}
        />
      )}
    </main>
  );
}
