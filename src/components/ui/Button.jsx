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
    "inline-flex items-center justify-center gap-2 font-bold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary: "bg-primary-600 text-white hover:bg-primary-700",
    secondary: "bg-accent-500 text-primary-700 hover:bg-accent-600",
    accent: "bg-accent-500 text-primary-600 hover:bg-accent-600",
    outline:
      "border-[1.5px] border-primary-600 bg-surface text-primary-600 hover:bg-primary-50",
    cream: "bg-cream text-primary-600 hover:bg-cream/80",
    ghost: "bg-transparent hover:bg-primary-50",
    ghostSoft: "bg-transparent hover:bg-primary-soft",
  };

  const sizes = {
    xsm: "h-7 min-w-[100px] rounded-full px-3 text-xs",
    sm: "h-9 min-w-[120px] rounded-full px-4 text-sm",
    md: "h-11 min-w-[150px] rounded-full px-6 text-base",
    lg: "h-[52px] min-w-[180px] rounded-full px-8 text-lg",
    hero: "h-auto min-w-0 rounded-xl px-5 py-3 text-sm",
    icon: "h-10 w-10 min-w-0 rounded-lg p-0",
    
  };

  const variantStyles = variants[variant];
  const sizeStyles = sizes[size];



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
