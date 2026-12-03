import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";

function FormField({ id, label, ...props }) {
  return (
    <Input id={id}>
      <Input.Label>{label}</Input.Label>
      <Input.Field {...props} />
    </Input>
  );
}

export default function CreateLessonModal({ value, onChange, onClose, onSubmit }) {
  const { t } = useTranslation();
  const setField = (field, fieldValue) =>
    onChange((current) => ({ ...current, [field]: fieldValue }));

  return (
    <Modal onClose={onClose} size="lg">
      <Modal.Header>{t("bookings.createTitle")}</Modal.Header>
      <Modal.Body>
        <form id="create-lesson-form" onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="new-booking-skill"
            label={t("bookings.skillName")}
            value={value.skillName}
            onChange={(event) => setField("skillName", event.target.value)}
            placeholder={t("bookings.skillExample")}
            required
            maxLength={100}
          />
          <FormField
            id="new-booking-learner"
            label={t("bookings.learnerName")}
            value={value.otherName}
            onChange={(event) => setField("otherName", event.target.value)}
            placeholder={t("bookings.studentName")}
            required
            maxLength={100}
          />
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
          <FormField
            id="new-booking-rate"
            label={t("profile.hourlyPrice")}
            type="number"
            min="1"
            value={value.hourlyRate}
            onChange={(event) => setField("hourlyRate", event.target.value)}
            required
          />
          <Input id="new-booking-notes" className="sm:col-span-2">
            <Input.Label>{t("bookings.notesOptional")}</Input.Label>
            <textarea
              value={value.notes}
              onChange={(event) => setField("notes", event.target.value)}
              rows={3}
              maxLength={500}
              className="w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 py-2 text-sm leading-6 text-text-main focus:border-primary-600 focus:outline-none"
            />
          </Input>
        </form>
      </Modal.Body>
      <Modal.Footer>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" form="create-lesson-form" variant="primary" size="sm">
          <Plus size={15} aria-hidden="true" />
          {t("bookings.addLesson")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
