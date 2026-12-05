import {
  CalendarClock,
  CheckCheck,
  Clock3,
  Hourglass,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import TeacherAvatar from "../ui/TeacherAvatar";
import { normalizeLessonStatus } from "../../constants/enums";

function formatLessonDate(value, language) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(language === "en" ? "en-US" : "ar-SY", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatusKey(status) {
  if (status === "AwaitingCompletion") return "awaitingCompletion";
  const normalized = normalizeLessonStatus(status);
  if (normalized === "Pending") return "pending";
  if (normalized === "Confirmed") return "confirmed";
  return "pending";
}

const STATUS_ICONS = {
  pending: Hourglass,
  confirmed: CheckCheck,
  awaitingCompletion: CalendarClock,
};

export default function UpcomingLessonsSection({ lessons = [], isLoading = false }) {
  const { t, i18n } = useTranslation();

  return (
    <section aria-labelledby="dashboard-upcoming-lessons">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-primary-500">
            {t("dashboard.lessonsEyebrow")}
          </p>
          <h2
            id="dashboard-upcoming-lessons"
            className="m-0 text-lg font-extrabold text-primary-900"
          >
            {t("dashboard.upcomingLessons")}
          </h2>
        </div>
        <Link
          to="/bookings"
          className="shrink-0 rounded-lg px-2 py-1 text-xs font-extrabold text-primary-700 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          {t("dashboard.viewAllLessons")}
        </Link>
      </div>

      {isLoading ? (
        <div
          role="status"
          className="rounded-2xl border border-neutral-100 bg-white p-6 text-center text-sm text-neutral-500"
        >
          {t("dashboard.loadingLessons")}
        </div>
      ) : lessons.length ? (
        <div className="space-y-3">
          {lessons.slice(0, 2).map((lesson) => {
            const statusKey = getStatusKey(lesson.status);
            const StatusIcon = STATUS_ICONS[statusKey];
            const otherUser = lesson.otherUser || {};
            return (
              <article
                key={lesson.id}
                className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <TeacherAvatar
                      src={otherUser.profileImage}
                      name={otherUser.fullName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <h3 className="m-0 truncate text-sm font-extrabold text-neutral-900">
                        {lesson.skillName}
                      </h3>
                      <p className="mb-0 mt-1 truncate text-xs text-neutral-500">
                        {t("dashboard.lessonWith", { name: otherUser.fullName })}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-2.5 py-1 text-[10px] font-extrabold text-primary-700">
                    <StatusIcon size={13} aria-hidden="true" />
                    {t(`dashboard.lessonStatus.${statusKey}`)}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-neutral-600">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock size={14} className="text-primary-500" aria-hidden="true" />
                      {formatLessonDate(lesson.lessonDate, i18n.language)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 size={14} className="text-primary-500" aria-hidden="true" />
                      {t("dashboard.durationHours", {
                        count: lesson.durationHours,
                      })}
                    </span>
                  </div>
                  <span className="rounded-lg bg-neutral-50 px-2.5 py-1.5 text-[10px] font-bold text-neutral-600">
                    {t(`dashboard.role.${lesson.role}`)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-neutral-200 bg-white p-6 text-center">
          <p className="m-0 text-sm font-semibold text-neutral-600">
            {t("dashboard.noUpcomingLessons")}
          </p>
        </div>
      )}
    </section>
  );
}
