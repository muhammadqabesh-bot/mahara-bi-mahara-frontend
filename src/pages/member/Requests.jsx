import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Inbox, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Pagination from "../../components/ui/Pagination";
import CreateLessonFromRequestModal from "../../components/requests/CreateLessonFromRequestModal";
import LinkedLessonsModal from "../../components/requests/LinkedLessonsModal";
import RequestCard from "../../components/requests/RequestCard";
import RequestsHeader from "../../components/requests/RequestsHeader";
import {
  CONNECT_REQUEST_STATUS_FILTERS,
} from "../../api/requests.api";
import {
  useMyConnectRequests,
  useRespondConnectRequest,
} from "../../hooks/useConnectRequests";
import { useCreateLesson } from "../../hooks/useLessons";
import { translateServerMessage } from "../../utils/translateServerMessage";

const PAGE_LIMIT = 10;

const statusCountKeys = {
  Pending: "Pending",
  Accepted: "Accepted",
  InProgress: "InProgress",
  Rejected: "Rejected",
  Cancelled: "Cancelled",
  Expired: "Expired",
  Completed: "Completed",
};

function getCount(counts, status) {
  if (status === "all") {
    if (counts.all !== undefined) return Number(counts.all) || 0;
    if (counts.total !== undefined) return Number(counts.total) || 0;
    return Object.values(statusCountKeys)
      .reduce((total, key) => total + (Number(counts[key]) || 0), 0);
  }
  const key = statusCountKeys[status];
  return key && counts[key] !== undefined ? Number(counts[key]) || 0 : 0;
}

export default function Requests() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [direction, setDirection] = useState("received");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [contactsByRequestId, setContactsByRequestId] = useState({});

  const activeStatus = CONNECT_REQUEST_STATUS_FILTERS.includes(status)
    ? status
    : "all";
  const requestsQuery = useMyConnectRequests({
    direction,
    status: activeStatus === "all" ? undefined : activeStatus,
    page,
    limit: PAGE_LIMIT,
  });
  const otherDirection = direction === "received" ? "sent" : "received";
  const otherDirectionCountQuery = useMyConnectRequests({
    direction: otherDirection,
    page: 1,
    limit: 1,
  });
  const respondMutation = useRespondConnectRequest();
  const createLessonMutation = useCreateLesson();
  const requests = requestsQuery.data?.items || [];
  const counts = requestsQuery.data?.counts || {};
  const directionCounts = requestsQuery.data?.directionCounts || {};
  const pagination = requestsQuery.data?.pagination;
  const pendingAction = respondMutation.isPending;
  const statusCounts = Object.fromEntries(
    CONNECT_REQUEST_STATUS_FILTERS.map((filter) => [
      filter,
      getCount(counts, filter),
    ]),
  );
  const currentDirectionCount =
    activeStatus === "all"
      ? Number(pagination?.total) || 0
      : getCount(counts, "all");
  const otherDirectionCount =
    Number(
      otherDirectionCountQuery.data?.pagination?.total ??
        otherDirectionCountQuery.data?.counts?.total,
    ) || 0;
  const receivedCount =
    directionCounts.received !== undefined ||
    directionCounts.incoming !== undefined
      ? Number(directionCounts.received ?? directionCounts.incoming) || 0
      : direction === "received"
        ? currentDirectionCount
        : otherDirectionCount;
  const sentCount =
    directionCounts.sent !== undefined
      ? Number(directionCounts.sent) || 0
      : direction === "sent"
        ? currentDirectionCount
        : otherDirectionCount;

  const showError = (error) =>
    setFeedback({
      type: "error",
      message: translateServerMessage(error.message, true),
    });

  const confirmAction = async (request, action) => {
    const message = t(
      action === "reject" ? "requests.rejectConfirm" : "requests.cancelConfirm",
      {
        name: request.other.fullName || t("requests.unknownPerson"),
        skill: request.skillName || t("requests.unknownSkill"),
      },
    );
    if (!window.confirm(message)) return;

    const responseAction = action === "reject" ? "Reject" : "Cancel";
    try {
      await respondMutation.mutateAsync({
        id: request.id,
        action: responseAction,
      });
      setFeedback({
        type: "success",
        message: t(
          action === "reject"
            ? "requests.rejectedFeedback"
            : "requests.cancelledFeedback",
        ),
      });
    } catch (error) {
      showError(error);
    }
  };

  const acceptRequest = async (request) => {
    try {
      const response = await respondMutation.mutateAsync({
        id: request.id,
        action: "Accept",
      });
      if (response?.contacts) {
        setContactsByRequestId((current) => ({
          ...current,
          [String(request.id)]: response.contacts,
        }));
      }
      setFeedback({
        type: "success",
        message: response?.message
          ? translateServerMessage(response.message, false)
          : t("requests.acceptedFeedback"),
      });
    } catch (error) {
      showError(error);
    }
  };

  const createLesson = async (values) => {
    const request = dialog.request;
    const startsAt = new Date(`${values.date}T${values.time}`);
    const durationHours = Number(values.durationHours);
    if (
      Number.isNaN(startsAt.getTime()) ||
      startsAt <= new Date() ||
      !Number.isFinite(durationHours) ||
      durationHours <= 0 ||
      !Number.isInteger(Number(request.id)) ||
      Number(request.id) <= 0 ||
      !Number.isInteger(Number(values.skillId)) ||
      Number(values.skillId) <= 0
    ) {
      setFeedback({
        type: "error",
        message: t("requests.invalidLessonTime"),
      });
      return;
    }

    try {
      await createLessonMutation.mutateAsync({
        connectRequestId: Number(request.id),
        skillId: Number(values.skillId),
        lessonDate: startsAt.toISOString(),
        durationHours,
      });
      await queryClient.invalidateQueries({ queryKey: ["connect-requests"] });
      setDialog(null);
      setFeedback({
        type: "success",
        message: t("requests.lessonCreatedFeedback"),
      });
    } catch (error) {
      showError(error);
      setDialog((current) =>
        current?.type === "create-lesson"
          ? {
              ...current,
              error: translateServerMessage(error.message, true),
            }
          : current,
      );
    }
  };

  return (
    <main
      className="min-h-[calc(100dvh-76px)] bg-neutral-50 py-7 sm:py-9"
      dir={i18n.dir()}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <RequestsHeader
          direction={direction}
          onDirectionChange={(nextDirection) => {
            setDirection(nextDirection);
            setStatus("all");
            setPage(1);
          }}
          status={activeStatus}
          onStatusChange={(nextStatus) => {
            setStatus(nextStatus);
            setPage(1);
          }}
          counts={{
            direction: { received: receivedCount, sent: sentCount },
            status: statusCounts,
          }}
        />

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-6 ${
              feedback.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-900"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            <span className="flex-1">{feedback.message}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("requests.dismissNotice")}
              onClick={() => setFeedback(null)}
              className="h-8 w-8 min-w-0"
            >
              <X size={15} aria-hidden="true" />
            </Button>
          </div>
        )}

        {requestsQuery.isPending ? (
          <Card className="px-5 py-12 text-center">
            <p role="status" className="m-0 text-sm text-neutral-600">
              {t("requests.loading")}
            </p>
          </Card>
        ) : requestsQuery.isError ? (
          <Card className="px-5 py-10 text-center">
            <p role="alert" className="m-0 text-sm font-semibold text-rose-800">
              {t("requests.loadError", {
                message: translateServerMessage(
                  requestsQuery.error.message,
                  true,
                ),
              })}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => requestsQuery.refetch()}
              className="mt-4"
            >
              {t("requests.retry")}
            </Button>
          </Card>
        ) : requests.length > 0 ? (
          <section className="grid gap-4 lg:grid-cols-2" aria-live="polite">
            {requests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                direction={direction}
                contacts={
                  contactsByRequestId[String(request.id)] ?? request.contacts
                }
                actionPending={pendingAction}
                onAccept={acceptRequest}
                onReject={(selected) => confirmAction(selected, "reject")}
                onCancel={(selected) => confirmAction(selected, "cancel")}
                onCreateLesson={(selected) =>
                  setDialog({ type: "create-lesson", request: selected })
                }
                onShowLessons={(selected) =>
                  setDialog({ type: "linked-lessons", request: selected })
                }
              />
            ))}
          </section>
        ) : (
          <Card className="px-5 py-12 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-700">
              <Inbox size={25} aria-hidden="true" />
            </span>
            <h2 className="mb-0 mt-4 text-base font-bold text-primary-800">
              {t("requests.emptyTitle")}
            </h2>
            <p className="mb-0 mt-2 text-sm text-neutral-500">
              {t("requests.emptyDescription")}
            </p>
          </Card>
        )}

        {!requestsQuery.isError && (
          <Pagination
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            onPageChange={setPage}
            disabled={requestsQuery.isFetching}
          />
        )}
      </div>

      {dialog?.type === "create-lesson" && (
        <CreateLessonFromRequestModal
          request={dialog.request}
          error={dialog.error}
          isPending={createLessonMutation.isPending}
          onClose={() => setDialog(null)}
          onSubmit={createLesson}
        />
      )}
      {dialog?.type === "linked-lessons" && (
        <LinkedLessonsModal
          request={dialog.request}
          onClose={() => setDialog(null)}
        />
      )}
    </main>
  );
}
