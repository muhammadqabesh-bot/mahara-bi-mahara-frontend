import { useTranslation } from "react-i18next";
import { CalendarDays, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import { useConnectRequest } from "../../hooks/useConnectRequests";
import { translateServerMessage } from "../../utils/translateServerMessage";

const LESSON_STATUS_KEYS = {
  pending: "requests.lessonStatus.pending",
  accepted: "requests.lessonStatus.accepted",
  needs_confirmation: "requests.lessonStatus.needsConfirmation",
  completed: "requests.lessonStatus.completed",
  cancelled: "requests.lessonStatus.cancelled",
  disputed: "requests.lessonStatus.disputed",
};

export default function LinkedLessonsModal({ request, onClose }) {
  const { t, i18n } = useTranslation();
  const requestQuery = useConnectRequest(request.id, request.direction);
  const currentRequest = requestQuery.data || request;

  return (
    <Modal onClose={onClose} size="md">
      <Modal.Header>
        {t("requests.linkedLessonsTitle", { skill: currentRequest.skillName })}
      </Modal.Header>
      <Modal.Body>
        {requestQuery.isError && (
          <p role="alert" className="mb-3 mt-0 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            {t("requests.detailsLoadError", {
              message: translateServerMessage(
                requestQuery.error.message,
                true,
              ),
            })}
          </p>
        )}
        {currentRequest.linkedLessons.length > 0 ? (
          <ul className="m-0 list-none space-y-3 p-0">
            {currentRequest.linkedLessons.map((lesson) => {
              const date = new Date(lesson.startsAt);
              const statusKey =
                lesson.status === "needs_confirmation"
                  ? "needsConfirmation"
                  : lesson.status;
              return (
                <li
                  key={lesson.id}
                  className="rounded-xl border border-neutral-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="m-0 inline-flex items-center gap-2 text-sm font-bold text-primary-800">
                      <CalendarDays size={16} aria-hidden="true" />
                      {lesson.startsAt && !Number.isNaN(date.getTime())
                        ? date.toLocaleString(i18n.language === "en" ? "en-US" : "ar-SY", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })
                        : t("requests.lessonDateUnknown")}
                    </p>
                    <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700">
                      {t(LESSON_STATUS_KEYS[statusKey] || "requests.lessonStatus.pending")}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-neutral-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 size={14} aria-hidden="true" />
                      {t("requests.lessonDurationValue", { count: lesson.durationHours })}
                    </span>
                    <span>
                      {t("requests.lessonTotal", {
                        amount: lesson.totalCost.toLocaleString("en-US"),
                      })}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : requestQuery.isPending ? (
          <p role="status" className="m-0 rounded-xl border border-neutral-200 px-4 py-8 text-center text-sm text-neutral-500">
            {t("requests.loading")}
          </p>
        ) : (
          <p className="m-0 rounded-xl border border-dashed border-neutral-300 px-4 py-8 text-center text-sm text-neutral-500">
            {t("requests.noLinkedLessons")}
          </p>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          {t("common.close")}
        </Button>
        <Link
          to="/bookings"
          className="inline-flex h-9 items-center justify-center rounded-full bg-primary-600 px-4 text-sm font-bold text-white transition-colors hover:bg-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
        >
          {t("requests.goToBookings")}
        </Link>
      </Modal.Footer>
    </Modal>
  );
}
