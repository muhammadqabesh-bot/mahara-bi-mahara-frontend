import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";

export default function ReviewLessonModal({
  booking,
  value,
  onChange,
  onClose,
  onSubmit,
  error,
  isPending = false,
}) {
  const { t } = useTranslation();
  return (
    <Modal onClose={onClose} size="md">
      <Modal.Header>{t("bookings.reviewTitle")}</Modal.Header>
      <Modal.Body>
        <form id="review-lesson-form" onSubmit={onSubmit} className="space-y-4">
          {error && (
            <p
              role="alert"
              className="m-0 rounded-lg bg-rose-50 p-3 text-sm leading-6 text-rose-900"
            >
              {error}
            </p>
          )}
          <p className="m-0 text-sm leading-6 text-neutral-600">
            {t("bookings.reviewQuestion", { skill: booking.skillName })}
          </p>
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 text-sm font-semibold text-neutral-700">
              {t("bookings.chooseStars")}
            </legend>
            <div className="flex items-center gap-1" dir="ltr">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  disabled={isPending}
                  aria-label={t("bookings.starsAria", { count: rating })}
                  aria-pressed={value.rating === rating}
                  onClick={() =>
                    onChange((current) => ({ ...current, rating }))
                  }
                  className="rounded-lg p-2 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-primary-600"
                >
                  <Star
                    size={28}
                    className={
                      rating <= value.rating
                        ? "fill-accent-500 text-accent-500"
                        : "text-neutral-300"
                    }
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </fieldset>
          <Input id="review-comment">
            <Input.Label>{t("bookings.reviewCommentOptional")}</Input.Label>
            <textarea
              value={value.comment}
              disabled={isPending}
              onChange={(event) =>
                onChange((current) => ({
                  ...current,
                  comment: event.target.value,
                }))
              }
              rows={4}
              maxLength={1000}
              placeholder={t("bookings.reviewPlaceholder")}
              className="w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 py-2 text-sm leading-6 text-text-main focus:border-primary-600 focus:outline-none"
            />
          </Input>
        </form>
      </Modal.Body>
      <Modal.Footer>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={onClose}
        >
          {t("common.cancel")}
        </Button>
        <Button
          type="submit"
          form="review-lesson-form"
          variant="primary"
          size="sm"
          disabled={!value.rating || isPending}
        >
          <Star size={15} aria-hidden="true" />
          {t(isPending ? "bookings.reviewSubmitting" : "bookings.submitReview")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
