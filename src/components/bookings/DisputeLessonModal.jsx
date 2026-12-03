import { Flag } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import { DISPUTE_REASONS } from "./bookingUtils";

export default function DisputeLessonModal({
  booking,
  value,
  onChange,
  onClose,
  onSubmit,
}) {
  const { t } = useTranslation();
  const setField = (field, fieldValue) =>
    onChange((current) => ({ ...current, [field]: fieldValue }));

  return (
    <Modal onClose={onClose} size="lg">
      <Modal.Header>{t("bookings.disputeTitle")}</Modal.Header>
      <Modal.Body>
        <form id="dispute-lesson-form" onSubmit={onSubmit} className="space-y-4">
          <p className="m-0 text-sm leading-6 text-neutral-600">
            {t("bookings.disputeDescription", { skill: booking.skillName })}
          </p>
          <Input id="dispute-reason">
            <Input.Label>{t("bookings.disputeReason")}</Input.Label>
            <select
              value={value.reason}
              onChange={(event) => setField("reason", event.target.value)}
              className="h-12 w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 text-base text-text-main focus:border-primary-600 focus:outline-none"
            >
              {DISPUTE_REASONS.map((reason) => (
                <option key={reason} value={t(reason)}>
                  {t(reason)}
                </option>
              ))}
            </select>
          </Input>
          <Input id="dispute-description">
            <Input.Label>{t("bookings.problemDescription")}</Input.Label>
            <textarea
              required
              minLength={8}
              maxLength={1000}
              value={value.description}
              onChange={(event) => setField("description", event.target.value)}
              rows={4}
              placeholder={t("bookings.disputePlaceholder")}
              className="w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 py-2 text-sm leading-6 text-text-main focus:border-primary-600 focus:outline-none"
            />
          </Input>
          <Input id="dispute-evidence">
            <Input.Label>{t("bookings.evidenceOptional")}</Input.Label>
            <Input.Field
              type="file"
              accept="image/*,.pdf,.txt"
              className="h-auto py-2 text-sm file:me-3 file:rounded-lg file:border-0 file:bg-primary-50 file:px-3 file:py-2 file:font-semibold file:text-primary-700"
              onChange={(event) =>
                setField("evidenceName", event.target.files?.[0]?.name || "")
              }
            />
            {value.evidenceName && (
              <p className="mb-0 mt-2 text-xs text-neutral-500">
                {t("bookings.selectedFile", { name: value.evidenceName })}
              </p>
            )}
          </Input>
        </form>
      </Modal.Body>
      <Modal.Footer>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button
          type="submit"
          form="dispute-lesson-form"
          variant="primary"
          size="sm"
          disabled={value.description.trim().length < 8}
          className="bg-error hover:bg-error/90"
        >
          <Flag size={15} aria-hidden="true" />
          {t("bookings.submitDispute")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
