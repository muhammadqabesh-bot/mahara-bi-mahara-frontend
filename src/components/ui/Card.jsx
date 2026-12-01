import Button from "./Button";
import Chip from "./Chip";

function Card({ children, className = "", variant = "default", ...props }) {
  const variants = {
    default: "rounded-2xl border border-primary-100 bg-surface shadow-sm",
    flat: "rounded-2xl border border-primary-100 bg-surface shadow-none",
    stat: "rounded-xl border-0 bg-surface p-2 shadow-none sm:rounded-2xl sm:p-3",
  };
  const variantStyles = variants[variant];

  if (!variantStyles) {
    throw new Error(`Unsupported card variant: ${variant}`);
  }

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
  category,
  title,
  description,
  actionLabel = "ابدأ الآن",
  onAction,
  image,
  children,
}) {
  return (
    <article className="flex flex-col justify-between rounded-[20px] border-[1.5px] border-[#EFE8F6] bg-surface p-4 shadow-xs transition hover:shadow-md">
      <div>
        <div className="bg-grad-royal h-36 w-full overflow-hidden rounded-[14px]">
          {image && (
            <img
              src={image}
              alt={title}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="mt-4 flex flex-col items-start gap-2">
          {category && <Chip>{category}</Chip>}
          <h3 className="typo-title text-ink">{title}</h3>
          {description && (
            <p className="typo-label text-[#6B5F7A] line-clamp-2">
              {description}
            </p>
          )}
          {children}
        </div>
      </div>

      {onAction && (
        <div className="mt-5 flex justify-end">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </article>
  );
}

export default Card;