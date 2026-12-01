export default function Toggle({
  checked = false,
  onChange,
  label,
  disabled = false,
}) {
  return (
    <label
      className={`inline-flex items-center gap-2.5 select-none ${
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      }`}
    >
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
        aria-label={typeof label === 'string' ? label : undefined}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 peer-checked:bg-primary-600 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-600 peer-disabled:cursor-not-allowed ${
          checked ? 'bg-primary-600' : 'bg-[#D9CFE6]'
        }`}
      >
        <span
          className={`absolute h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform duration-200 ltr:left-[3px] rtl:right-[3px] ${
            checked ? 'ltr:translate-x-5 rtl:-translate-x-5' : ''
          }`}
        />
      </span>
      {label && <span className="typo-label text-ink">{label}</span>}
    </label>
  );
}