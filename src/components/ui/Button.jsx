import { createContext, useContext } from "react";

const ButtonContext = createContext();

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
    "inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary: "bg-primary text-white hover:bg-primary/90",
    secondary: "bg-secondary text-white hover:bg-secondary/90",
    outline: "border border-primary text-primary hover:bg-primary/10",
    ghost: "text-gray-700 hover:bg-gray-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-5 py-2.5 text-base",
    lg: "px-6 py-3 text-lg",
  };

  return (
    <ButtonContext.Provider value={{ isLoading, size, variant }}>
      <button
        type={type}
        disabled={isDisabled}
        onClick={onClick}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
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

  return <span className={`inline-flex shrink-0 ${className}`}>{children}</span>;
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