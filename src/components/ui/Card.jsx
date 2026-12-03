import Button from "./Button";
import Chip from "./Chip";
import { BadgeCheck, MapPin, Star } from "lucide-react";

function Card({ children, className = "", variant = "default", ...props }) {
  const variants = {
    default: "rounded-2xl border border-primary-100 bg-surface shadow-sm",
    flat: "rounded-2xl border border-primary-100 bg-surface shadow-none",
    stat: "rounded-xl border-0 bg-surface p-2 shadow-none sm:rounded-2xl sm:p-3",
    custom: "",
  };
  const variantStyles = variants[variant];


  return (
    <article
      className={`${variantStyles} ${className}`}
      {...props}
    >
      {children}
    </article>
  );
}

function CardHeader({ children, className = "", ...props }) {
  return (
    <header className={`p-5 ${className}`} {...props}>
      {children}
    </header>
  );
}

function CardContent({ children, className = "", ...props }) {
  return (
    <div className={`p-5 pt-0 ${className}`} {...props}>
      {children}
    </div>
  );
}

function CardFooter({ children, className = "", ...props }) {
  return (
    <footer
      className={`flex items-center gap-3 p-5 pt-0 ${className}`}
      {...props}
    >
      {children}
    </footer>
  );
}

Card.Header = CardHeader;
Card.Content = CardContent;
Card.Footer = CardFooter;

export function SkillCard({
  duration,
  hourlyRate,
  category,
  title,
  icon: SkillIcon,
  description,
  isVerified = false,
  verificationBadgeTitle,
  rating,
  governorate,
  experienceLevel,
  actionLabel = "ابدأ الآن",
  onAction,
  image,
  children,
}) {
  return (
    <article className="flex min-h-[240px] flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 text-right shadow-none transition hover:shadow-sm">
      <div>
        {image ? (
          <div className="relative h-[140px] w-full overflow-hidden rounded-[12px] bg-primary-50">
            <img
              src={image}
              alt={title}
              className="h-full w-full object-cover object-top"
            />
            {category && (
              <Chip
                size="sm"
                active
                className="absolute left-1.5 right-auto top-1.5 h-[26px] bg-accent-500 px-3 text-[10px] text-primary-800"
              >
                {category}
              </Chip>
            )}
          </div>
        ) : (
          (duration || category || hourlyRate) && (
            <div className="flex w-full items-center justify-between gap-2 rounded-full bg-accent-500 px-4 py-1.5 text-sm font-bold text-neutral-900">
              {(duration || category) && <span>{duration || category}</span>}
              {hourlyRate && (
                <span
                  className={`text-xs font-semibold ${
                    !duration && !category ? "mx-auto" : ""
                  }`}
                >
                  {hourlyRate}
                </span>
              )}
            </div>
          )
        )}

        <div className={`${image ? "mt-4" : "mt-4"} flex flex-col items-start gap-3`}>
          <div className="flex w-full items-center gap-2">
            {SkillIcon && (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-50 p-2 text-primary-700">
                <SkillIcon size={20} aria-hidden="true" />
              </span>
            )}
            <h3 className="m-0 min-w-0 flex-1 truncate text-right text-base font-bold text-primary-700">
              {title}
            </h3>
          </div>
          {description && (
            <div className="flex w-full items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5 truncate text-sm font-medium text-neutral-700">
                {description}
                {isVerified && (
                  <BadgeCheck
                    size={16}
                    className="shrink-0 fill-sky-100 text-sky-600"
                    aria-label={verificationBadgeTitle || "مدرّس موثّق"}
                    title={verificationBadgeTitle || "مدرّس موثّق"}
                    role="img"
                  />
                )}
              </span>
              {rating && (
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-neutral-700">
                  <Star
                    size={14}
                    className="fill-accent-500 text-accent-500"
                    aria-hidden="true"
                  />
                  {rating}
                </span>
              )}
            </div>
          )}
          {(governorate || experienceLevel) && (
            <div className="flex w-full flex-wrap items-center gap-2">
              {governorate && (
                <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
                  <MapPin size={14} aria-hidden="true" />
                  {governorate}
                </span>
              )}
              {experienceLevel && (
                <Chip size="sm" tone="soft" className="h-6 px-2 text-[10px]">
                  {experienceLevel}
                </Chip>
              )}
            </div>
          )}
          {children}
        </div>
      </div>

      {onAction && (
        <div className="mt-5 flex">
          <Button variant="primary" size="md" onClick={onAction} className="h-11 w-full min-w-0 rounded-[11px] text-sm font-semibold">
            {actionLabel}
          </Button>
        </div>
      )}
    </article>
  );
}

export default Card;