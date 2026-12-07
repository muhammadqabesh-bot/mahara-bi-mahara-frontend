import { Flag } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Modal from "../ui/Modal";

export default function DisputeLessonModal({
  booking,
  value,
  error,
  isPending,
  onChange,
  onClose,
  onSubmit,
}) {
  const { t } = useTranslation();
  const setDescription = (description) =>
    onChange((current) => ({ ...current, description }));

  return (
    <Modal onClose={onClose} size="md">
      <Modal.Header>{t("bookings.disputeTitle")}</Modal.Header>
      <Modal.Body>
        <form id="open-dispute-form" onSubmit={onSubmit} className="space-y-4">
          <p className="m-0 text-sm leading-6 text-neutral-600">
            {t("bookings.disputeDescription", { skill: booking.skillName })}
          </p>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-neutral-700">
              {t("bookings.problemDescription")}
            </span>
            <textarea
              required
              maxLength={1000}
              value={value.description}
              onChange={(event) => setDescription(event.target.value)}
              rows={5}
              placeholder={t("bookings.disputePlaceholder")}
              className="w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 py-2 text-sm leading-6 text-text-main focus:border-primary-600 focus:outline-none"
            />
            <span className="mt-1 block text-end text-[10px] text-neutral-400">
              {t("bookings.disputeCharacterCount", {
                count: value.description.length,
                max: 1000,
              })}
            </span>
          </label>
          {error && (
            <p role="alert" className="m-0 rounded-lg bg-rose-50 p-3 text-xs leading-5 text-rose-800">
              {error}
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
          form="open-dispute-form"
          variant="primary"
          size="sm"
          disabled={!value.description.trim() || value.description.length > 1000}
          isLoading={isPending}
          className="bg-error hover:bg-error/90"
        >
          <Flag size={15} aria-hidden="true" />
          {isPending ? t("bookings.disputeSubmitting") : t("bookings.submitDispute")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
