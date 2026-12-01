import { createContext, useContext } from "react";

const ButtonContext = createContext({ isLoading: false });

function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  type = "button",
  onClick,
  className = "",
  ...props
}) {
  const isDisabled = disabled || isLoading;

  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-full font-bold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary: "bg-primary-600 text-white hover:bg-primary-700",
    accent: "bg-accent-500 text-primary-600 hover:bg-accent-600",
    outline:
      "border-[1.5px] border-primary-600 bg-surface text-primary-600 hover:bg-primary-50",
    cream: "bg-cream text-primary-600 hover:bg-cream/80",
    ghost: "bg-transparent text-neutral-800 hover:bg-primary-50",
  };

  const sizes = {
    sm: "h-9 min-w-[120px] px-4 text-sm",
    md: "h-11 min-w-[150px] px-6 text-base",
    lg: "h-[52px] min-w-[180px] px-8 text-lg",
  };

  const variantStyles = variants[variant];
  const sizeStyles = sizes[size];

  if (!variantStyles) {
    throw new Error(`Unsupported button variant: ${variant}`);
  }

  if (!sizeStyles) {
    throw new Error(`Unsupported button size: ${size}`);
  }

  return (
    <ButtonContext.Provider value={{ isLoading, size, variant }}>
      <button
        type={type}
        disabled={isDisabled}
        onClick={onClick}
        className={`${baseStyles} ${variantStyles} ${sizeStyles} ${className}`}
        {...props}
      >
        {children}
      </button>
    </ButtonContext.Provider>
  );
}

function ButtonIcon({ children, className = "" }) {
  const { isLoading } = useContext(ButtonContext);

  if (isLoading) return null;

  return (
    <span className={`inline-flex shrink-0 ${className}`}>{children}</span>
  );
}

function ButtonText({ children, className = "" }) {
  return <span className={className}>{children}</span>;
}

function ButtonSpinner({ className = "" }) {
  const { isLoading } = useContext(ButtonContext);

  if (!isLoading) return null;

  return (
    <span
      className={`h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      aria-hidden="true"
    />
  );
}

Button.Icon = ButtonIcon;
Button.Text = ButtonText;
Button.Spinner = ButtonSpinner;

export default Button;
