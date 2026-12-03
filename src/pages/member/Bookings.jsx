import { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Card from "../../components/ui/Card";
import BookingsHeader from "../../components/bookings/BookingsHeader";
import CreateLessonModal from "../../components/bookings/CreateLessonModal";
import DisputeLessonModal from "../../components/bookings/DisputeLessonModal";
import LessonCard from "../../components/bookings/LessonCard";
import LessonDetailsModal from "../../components/bookings/LessonDetailsModal";
import ReviewLessonModal from "../../components/bookings/ReviewLessonModal";
import { formatMoney } from "../../components/bookings/bookingUtils";
import {
  BOOKING_STATUSES,
  INITIAL_BOOKING_BALANCE,
  MOCK_BOOKINGS,
} from "../../data/mockBookings";

export default function Bookings() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState(() =>
    MOCK_BOOKINGS.map((booking) => ({ ...booking })),
  );
  const [role, setRole] = useState("learner");
  const [activeStatus, setActiveStatus] = useState("pending");
  const [availableBalance, setAvailableBalance] = useState(
    INITIAL_BOOKING_BALANCE,
  );
  const [reservedBalance, setReservedBalance] = useState(0);
  const [dialog, setDialog] = useState(null);
  const [feedback, setFeedback] = useState("");

  const roleBookings = useMemo(
    () => bookings.filter((booking) => booking.role === role),
    [bookings, role],
  );
  const statusCounts = useMemo(
    () =>
      Object.fromEntries(
        BOOKING_STATUSES.map(({ id }) => [
          id,
          roleBookings.filter((booking) => booking.status === id).length,
        ]),
      ),
    [roleBookings],
  );
  const visibleBookings = roleBookings.filter(
    (booking) => booking.status === activeStatus,
  );

  const updateBooking = (bookingId, updater) => {
    setBookings((current) =>
      current.map((booking) =>
        booking.id === bookingId ? updater(booking) : booking,
      ),
    );
  };

  const acceptBooking = (booking) => {
    if (booking.role === "teacher") {
      updateBooking(booking.id, (current) => ({
        ...current,
        status: "accepted",
        learnerConfirmed: false,
        teacherConfirmed: false,
      }));
      setActiveStatus("accepted");
      setFeedback(t("bookings.acceptLearnerRequestFeedback"));
      return;
    }

    const cost = Number(booking.totalPrice) || 0;
    if (availableBalance < cost) {
      setDialog({
        type: "insufficient",
        cost,
        available: availableBalance,
        missing: cost - availableBalance,
      });
      return;
    }

    setAvailableBalance((balance) => balance - cost);
    setReservedBalance((balance) => balance + cost);
    updateBooking(booking.id, (current) => ({
      ...current,
      status: "accepted",
      learnerConfirmed: false,
      teacherConfirmed: false,
    }));
    setActiveStatus("accepted");
    setFeedback(t("bookings.bookingAcceptedFeedback", { amount: formatMoney(cost) }));
  };

  const confirmLesson = (booking) => {
    const key =
      booking.role === "teacher" ? "teacherConfirmed" : "learnerConfirmed";
    let completed = false;
    updateBooking(booking.id, (current) => {
      const updated = { ...current, [key]: true };
      completed = updated.teacherConfirmed && updated.learnerConfirmed;
      return {
        ...updated,
        status: completed ? "completed" : "needs_confirmation",
      };
    });

    if (completed) {
      const amount = Number(booking.totalPrice) || 0;
      setReservedBalance((balance) => Math.max(0, balance - amount));
      setFeedback(t("bookings.bothConfirmedFeedback"));
      setActiveStatus("completed");
    } else {
      setFeedback(t("bookings.confirmationSavedFeedback"));
    }
  };

  const openDispute = (booking) => {
    setDialog({
      type: "dispute",
      booking,
      value: {
        reason: t("bookings.disputeReasons.noShow"),
        description: "",
        evidenceName: "",
      },
    });
  };

  const submitDispute = (event) => {
    event.preventDefault();
    const { booking, value } = dialog;
    if (!value.description.trim()) return;

    updateBooking(booking.id, (current) => ({
      ...current,
      status: "disputed_cancelled",
      dispute: {
        ...value,
        description: value.description.trim(),
        createdAt: new Date().toISOString(),
      },
    }));
    setActiveStatus("disputed_cancelled");
    setDialog(null);
    setFeedback(t("bookings.disputeOpenedFeedback"));
  };

  const submitReview = (event) => {
    event.preventDefault();
    if (!dialog.value.rating) return;
    const { booking, value } = dialog;
    updateBooking(booking.id, (current) => ({
      ...current,
      review: {
        rating: value.rating,
        comment: value.comment.trim(),
        createdAt: new Date().toISOString(),
      },
    }));
    setDialog(null);
    setFeedback(t("bookings.reviewSavedFeedback"));
  };

  const submitNewBooking = (event) => {
    event.preventDefault();
    const { value } = dialog;
    const hourly = Number(value.hourlyRate);
    const duration = Number(value.durationHours);
    if (
      !value.skillName.trim() ||
      !value.otherName.trim() ||
      !value.startsAt ||
      hourly <= 0 ||
      duration <= 0
    ) {
      return;
    }

    const nextBooking = {
      id: `local-${Date.now()}`,
      role: "teacher",
      status: "pending",
      skillName: value.skillName.trim(),
      otherName: value.otherName.trim(),
      otherImage: "",
      startsAt: new Date(value.startsAt).toISOString(),
      durationHours: duration,
      hourlyRate: hourly,
      totalPrice: hourly * duration,
      location: t("bookings.onlineSession"),
      notes: value.notes.trim(),
      createdAt: new Date().toISOString(),
      teacherConfirmed: false,
      learnerConfirmed: false,
      review: null,
      dispute: null,
    };

    setBookings((current) => [nextBooking, ...current]);
    setRole("teacher");
    setActiveStatus("pending");
    setDialog(null);
    setFeedback(t("bookings.demoBookingCreatedFeedback"));
  };

  const actionForBooking = (booking) => {
    if (booking.status === "pending") acceptBooking(booking);
    if (booking.status === "needs_confirmation") confirmLesson(booking);
  };

  return (
    <main
      className="min-h-[calc(100dvh-76px)] bg-neutral-50 px-4 py-7 sm:px-7 sm:py-9 lg:px-10"
      dir={i18n.dir()}
    >
      <div className="mx-auto max-w-[76rem] space-y-5">
        <BookingsHeader
          role={role}
          onRoleChange={(nextRole) => {
            setRole(nextRole);
            setActiveStatus("pending");
          }}
          activeStatus={activeStatus}
          onStatusChange={setActiveStatus}
          statusCounts={statusCounts}
          availableBalance={availableBalance}
          reservedBalance={reservedBalance}
          onCreate={() =>
            setDialog({
              type: "create",
              value: {
                skillName: "",
                otherName: "",
                startsAt: "",
                durationHours: "1",
                hourlyRate: "",
                notes: "",
              },
            })
          }
        />

        {feedback && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-900"
          >
            <CheckCircle2
              size={17}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            {feedback}
            <button
              type="button"
              onClick={() => setFeedback("")}
              aria-label={t("bookings.closeAlert")}
              className="ms-auto text-current opacity-70 hover:opacity-100"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-lg font-extrabold text-primary-800">
            {t(BOOKING_STATUSES.find((status) => status.id === activeStatus)?.labelKey)}
          </h2>
          <p className="m-0 text-xs text-neutral-500">
            {role === "teacher"
              ? t("bookings.showTeacherLessons")
              : t("bookings.showLearnerLessons")}
            {" • "}
            {t("bookings.lessonCount", { count: visibleBookings.length })}
          </p>
        </div>

        {visibleBookings.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {visibleBookings.map((booking) => (
              <LessonCard
                key={booking.id}
                booking={booking}
                onDetails={(selected) =>
                  setDialog({ type: "details", booking: selected })
                }
                onAction={actionForBooking}
                onDispute={openDispute}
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
                status: t(BOOKING_STATUSES.find((item) => item.id === activeStatus)?.labelKey),
              })}
            </h3>
            <p className="mb-0 mt-2 text-sm text-neutral-500">
              {t("bookings.emptyDescription")}
            </p>
          </Card>
        )}

        <p className="m-0 text-center text-xs text-neutral-500">
          {t("bookings.demoNote")}
        </p>
      </div>

      {dialog?.type === "details" && (
        <LessonDetailsModal
          booking={dialog.booking}
          onClose={() => setDialog(null)}
          onAction={(booking) => {
            setDialog(null);
            actionForBooking(booking);
          }}
          onDispute={openDispute}
        />
      )}
      {dialog?.type === "insufficient" && (
        <LessonDetailsModal
          insufficientBalance={dialog}
          onClose={() => setDialog(null)}
          onTopUp={() => navigate("/wallet")}
        />
      )}
      {dialog?.type === "create" && (
        <CreateLessonModal
          value={dialog.value}
          onChange={(update) =>
            setDialog((current) => ({
              ...current,
              value: typeof update === "function" ? update(current.value) : update,
            }))
          }
          onClose={() => setDialog(null)}
          onSubmit={submitNewBooking}
        />
      )}
      {dialog?.type === "review" && (
        <ReviewLessonModal
          booking={dialog.booking}
          value={dialog.value}
          onChange={(update) =>
            setDialog((current) => ({
              ...current,
              value: typeof update === "function" ? update(current.value) : update,
            }))
          }
          onClose={() => setDialog(null)}
          onSubmit={submitReview}
        />
      )}
      {dialog?.type === "dispute" && (
        <DisputeLessonModal
          booking={dialog.booking}
          value={dialog.value}
          onChange={(update) =>
            setDialog((current) => ({
              ...current,
              value: typeof update === "function" ? update(current.value) : update,
            }))
          }
          onClose={() => setDialog(null)}
          onSubmit={submitDispute}
        />
      )}
    </main>
  );
}
