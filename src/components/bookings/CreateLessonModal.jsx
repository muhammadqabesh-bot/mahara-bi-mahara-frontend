import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import { formatMoney } from "./bookingUtils";

function FormField({ id, label, ...props }) {
  return (
    <Input id={id}>
      <Input.Label>{label}</Input.Label>
      <Input.Field {...props} />
    </Input>
  );
}

export default function CreateLessonModal({
  value,
  onChange,
  onClose,
  onSubmit,
  mode = "create",
  isPending = false,
  error = "",
  requests = [],
  requestsLoading = false,
  requestsError = "",
  skills = [],
  skillsLoading = false,
  skillsError = "",
}) {
  const { t } = useTranslation();
  const setField = (field, fieldValue) =>
    onChange((current) => ({ ...current, [field]: fieldValue }));
  const isReschedule = mode === "reschedule";
  const selectedSkill = skills.find(
    (skill) => String(skill.id) === String(value.skillId),
  );
  const durationHours = Number(value.durationHours);
  const estimatedCost =
    Number(selectedSkill?.hourlyRate) * (Number.isFinite(durationHours) ? durationHours : 0);
  const canCreate =
    Number.isInteger(Number(value.connectRequestId)) &&
    Number(value.connectRequestId) > 0 &&
    Number.isInteger(Number(value.skillId)) &&
    Number(value.skillId) > 0 &&
    Number.isFinite(durationHours) &&
    durationHours > 0 &&
    Boolean(value.startsAt) &&
    !Number.isNaN(new Date(value.startsAt).getTime()) &&
    requests.some(
      (request) => String(request.id) === String(value.connectRequestId),
    ) &&
    skills.some((skill) => String(skill.id) === String(value.skillId));

  return (
    <Modal onClose={onClose} size="lg">
      <Modal.Header>
        {t(isReschedule ? "bookings.rescheduleTitle" : "bookings.createTitle")}
      </Modal.Header>
      <Modal.Body>
        {error && (
          <p role="alert" className="mb-4 mt-0 rounded-lg bg-rose-50 p-3 text-sm text-rose-900">
            {error}
          </p>
        )}
        <form id="create-lesson-form" onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          {!isReschedule && (
            <>
              <Input id="new-booking-request-id">
                <Input.Label>{t("bookings.selectLearnerRequest")}</Input.Label>
                <select
                  value={value.connectRequestId}
                  onChange={(event) =>
                    setField("connectRequestId", event.target.value)
                  }
                  required
                  disabled={requestsLoading || requests.length === 0}
                  className="h-12 w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 text-base text-text-main focus:border-primary-600 focus:outline-none"
                >
                  <option value="">
                    {requestsLoading
                      ? t("bookings.loadingAcceptedRequests")
                      : t("bookings.selectLearnerRequest")}
                  </option>
                  {requests.map((request) => (
                    <option key={request.id} value={request.id}>
                      {`${request.other?.fullName || t("bookings.learner")} (#${request.id})`}
                    </option>
                  ))}
                </select>
                {!requestsLoading && !requestsError && requests.length === 0 && (
                  <p className="mb-0 mt-1 text-xs leading-5 text-amber-800">
                    {t("bookings.noAcceptedRequests")}
                  </p>
                )}
                {requestsError && (
                  <p role="alert" className="mb-0 mt-1 text-xs leading-5 text-rose-800">
                    {requestsError}
                  </p>
                )}
              </Input>
              <Input id="new-booking-skill-id">
                <Input.Label>{t("bookings.selectTeachingSkill")}</Input.Label>
                <select
                  value={value.skillId}
                  onChange={(event) => setField("skillId", event.target.value)}
                  required
                  disabled={skillsLoading || skills.length === 0}
                  className="h-12 w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 text-base text-text-main focus:border-primary-600 focus:outline-none"
                >
                  <option value="">
                    {skillsLoading
                      ? t("bookings.loadingTeachingSkills")
                      : t("bookings.selectTeachingSkill")}
                  </option>
                  {skills.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {`${skill.name} — ${formatMoney(skill.hourlyRate)} / ${t("bookings.hour")}`}
                    </option>
                  ))}
                </select>
                {!skillsLoading && !skillsError && skills.length === 0 && (
                  <p className="mb-0 mt-1 text-xs leading-5 text-amber-800">
                    {t("bookings.noTeachingSkills")}
                  </p>
                )}
                {skillsError && (
                  <p role="alert" className="mb-0 mt-1 text-xs leading-5 text-rose-800">
                    {skillsError}
                  </p>
                )}
              </Input>
            </>
          )}
          <FormField
            id="new-booking-date"
            label={t("bookings.dateTimeField")}
            type="datetime-local"
            value={value.startsAt}
            onChange={(event) => setField("startsAt", event.target.value)}
            required
          />
          <FormField
            id="new-booking-duration"
            label={t("bookings.durationHours")}
            type="number"
            min="0.5"
            max="8"
            step="0.5"
            value={value.durationHours}
            onChange={(event) => setField("durationHours", event.target.value)}
            required
          />
          {!isReschedule && selectedSkill && durationHours > 0 && (
            <p className="m-0 rounded-xl bg-primary-50 px-4 py-3 text-sm font-semibold text-primary-800 sm:col-span-2">
              {t("bookings.estimatedLessonCost", {
                amount: formatMoney(estimatedCost),
              })}
            </p>
          )}
        </form>
      </Modal.Body>
      <Modal.Footer>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button
          type="submit"
          form="create-lesson-form"
          variant="primary"
          size="sm"
          disabled={
            isPending ||
            (!isReschedule &&
              (!canCreate ||
                requestsLoading ||
                skillsLoading ||
                Boolean(requestsError) ||
                Boolean(skillsError)))
          }
        >
          <Plus size={15} aria-hidden="true" />
          {t(isReschedule ? "bookings.rescheduleLesson" : "bookings.addLesson")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
