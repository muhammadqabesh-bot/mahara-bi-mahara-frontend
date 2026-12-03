import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "./Button";

const ModalContext = createContext(null);

function useModalContext(componentName) {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error(`${componentName} must be rendered inside Modal.`);
  }
  return context;
}

function ModalRoot({
  children,
  onClose,
  size = "md",
  dir,
  closeOnBackdrop = true,
  className = "",
}) {
  const { i18n } = useTranslation();
  const titleId = useId();
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const sizeStyles = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
  };
  const sizeClass = sizeStyles[size];

  if (!sizeClass) {
    throw new Error(`Unsupported modal size: ${size}`);
  }

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = "hidden";

    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current?.();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = [
        ...dialogRef.current.querySelectorAll(focusableSelector),
      ].filter((element) => element.getAttribute("aria-hidden") !== "true");

      if (!focusable.length) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);

  const contextValue = {
    onClose,
    titleId,
  };

  return createPortal(
    <ModalContext.Provider value={contextValue}>
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center bg-neutral-900/45 p-4"
        onMouseDown={(event) => {
          if (closeOnBackdrop && event.target === event.currentTarget) {
            onClose?.();
          }
        }}
        dir={dir || i18n.dir()}
      >
        <section
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className={`flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl ${sizeClass} ${className}`}
        >
          {children}
        </section>
      </div>
    </ModalContext.Provider>,
    document.body,
  );
}

function ModalHeader({ children, className = "", showClose = true }) {
  const { onClose, titleId } = useModalContext("Modal.Header");
  const { t } = useTranslation();

  return (
    <header
      className={`flex shrink-0 items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4 sm:px-6 ${className}`}
    >
      <h2
        id={titleId}
        className="m-0 text-lg font-extrabold text-primary-800"
      >
        {children}
      </h2>
      {showClose && (
        <Button
          type="button"
          variant="ghostSoft"
          size="icon"
          aria-label={t("modal.close")}
          onClick={onClose}
          className="h-9 w-9 shrink-0 rounded-full"
        >
          <X size={18} aria-hidden="true" />
        </Button>
      )}
    </header>
  );
}

function ModalBody({ children, className = "" }) {
  return (
    <div className={`min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 ${className}`}>
      {children}
    </div>
  );
}

function ModalFooter({ children, className = "" }) {
  return (
    <footer
      className={`flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-neutral-100 px-5 py-4 sm:px-6 ${className}`}
    >
      {children}
    </footer>
  );
}

ModalRoot.Header = ModalHeader;
ModalRoot.Body = ModalBody;
ModalRoot.Footer = ModalFooter;

export default ModalRoot;
