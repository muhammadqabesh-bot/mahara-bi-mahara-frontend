import { createContext, useContext, useId } from "react";

const InputContext = createContext({
  id: undefined,
  error: undefined,
  disabled: false,
});

function Input({
  children,
  id: providedId,
  error,
  disabled = false,
  className = "",
  ...props
}) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <InputContext.Provider value={{ id, error, disabled }}>
      <div className={`w-full ${className}`} {...props}>
        {children}
      </div>
    </InputContext.Provider>
  );
}

function InputLabel({
  children,
  htmlFor,
  spacing = true,
  className = "",
  ...props
}) {
  const { id } = useContext(InputContext);

  return (
    <label
      htmlFor={htmlFor ?? id}
      className={`${spacing ? "mb-2" : ""} block text-sm font-medium text-text-main ${className}`}
      {...props}
    >
      {children}
    </label>
  );
}

function InputField({ className = "", disabled, unstyled = false, ...props }) {
  const { id, error, disabled: rootDisabled } = useContext(InputContext);
  const isDisabled = disabled ?? rootDisabled;
  const describedBy = [props["aria-describedby"], error ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <input
      {...props}
      id={id}
      disabled={isDisabled}
      aria-invalid={error ? true : props["aria-invalid"]}
      aria-describedby={describedBy || undefined}
      className={`${unstyled ? "" : "h-12 w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 text-base text-text-main placeholder:text-[#8b7f99] focus:border-primary-600 focus:outline-none disabled:cursor-not-allowed disabled:border-[#d9cfe6] disabled:bg-[#f1eef5]"} ${
        error ? "border-error focus:border-error" : ""
      } ${className}`}
    />
  );
}

function InputError({ className = "", ...props }) {
  const { id, error } = useContext(InputContext);

  if (!error) return null;

  return (
    <p
      id={`${id}-error`}
      role="alert"
      className={`mt-2 text-sm text-error ${className}`}
      {...props}
    >
      {error}
    </p>
  );
}

Input.Label = InputLabel;
Input.Field = InputField;
Input.Error = InputError;

export default Input;