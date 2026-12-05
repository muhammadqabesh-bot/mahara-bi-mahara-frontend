import { Plus, Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Modal from "../ui/Modal";

export function AdminPageHeader({ title, description, action }) {
  const { t } = useTranslation();
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary-500">
          {t("admin.workspaceEyebrow")}
        </p>
        <h1 className="m-0 text-2xl font-extrabold text-primary-900 sm:text-3xl">
          {title}
        </h1>
        <p className="mb-0 mt-2 max-w-3xl text-sm leading-6 text-neutral-600">
          {description}
        </p>
      </div>
      {action}
    </header>
  );
}

export function AdminActionButton({ children, ...props }) {
  return (
    <Button
      size="sm"
      className="h-10 shrink-0 rounded-xl px-4"
      {...props}
    >
      <Plus size={16} aria-hidden="true" />
      {children}
    </Button>
  );
}

export function AdminStatCard({ icon: Icon, label, value, note, tone = "violet" }) {
  const tones = {
    violet: "bg-primary-50 text-primary-700",
    amber: "bg-accent-50 text-accent-700",
    emerald: "bg-emerald-50 text-emerald-700",
    rose: "bg-rose-50 text-rose-700",
    sky: "bg-sky-50 text-sky-700",
  };
  return (
    <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-bold leading-5 text-neutral-500">
          {label}
        </span>
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tones[tone]}`}>
          <Icon size={17} aria-hidden="true" />
        </span>
      </div>
      <p className="mb-0 mt-3 text-2xl font-extrabold tracking-tight text-primary-900">
        {value}
      </p>
      {note && (
        <p className="mb-0 mt-1 text-[10px] font-semibold text-neutral-500">
          {note}
        </p>
      )}
    </Card>
  );
}

export function AdminTable({ columns, children, empty = false, emptyText }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-start">
          <thead className="bg-neutral-50 text-[11px] font-extrabold text-neutral-500">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="whitespace-nowrap px-4 py-3 text-start"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-sm">
            {children}
          </tbody>
        </table>
      </div>
      {empty && (
        <p className="m-0 px-5 py-10 text-center text-sm text-neutral-500">
          {emptyText}
        </p>
      )}
    </div>
  );
}

export function AdminTableCell({ children, className = "" }) {
  return (
    <td className={`px-4 py-3.5 align-middle text-neutral-700 ${className}`}>
      {children}
    </td>
  );
}

export function AdminStatus({ value }) {
  const { t } = useTranslation();
  const statusStyles = {
    1: "bg-emerald-50 text-emerald-800",
    2: "bg-amber-50 text-amber-800",
    3: "bg-rose-50 text-rose-800",
    Active: "bg-emerald-50 text-emerald-800",
    Suspended: "bg-amber-50 text-amber-800",
    Banned: "bg-rose-50 text-rose-800",
    Completed: "bg-emerald-50 text-emerald-800",
    Pending: "bg-amber-50 text-amber-800",
    Approved: "bg-emerald-50 text-emerald-800",
    Rejected: "bg-rose-50 text-rose-800",
    Granted: "bg-emerald-50 text-emerald-800",
    Revoked: "bg-neutral-100 text-neutral-700",
  };
  const key = String(value);
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-extrabold ${statusStyles[key] || "bg-neutral-100 text-neutral-700"}`}>
      {t(`admin.status.${key}`, { defaultValue: key })}
    </span>
  );
}

export function AdminSearch({ value, onChange, placeholder }) {
  return (
    <label className="relative block min-w-0 flex-1">
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-neutral-400"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl border border-neutral-200 bg-white ps-9 pe-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
      />
    </label>
  );
}

export function AdminField({ label, children, hint, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-bold text-neutral-700">
        {label}
      </span>
      {children}
      {hint && (
        <span className="mt-1.5 block text-[10px] leading-5 text-neutral-500">
          {hint}
        </span>
      )}
    </label>
  );
}

export const adminControlClass =
  "min-h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100";

export function AdminModal({ title, onClose, children, size = "md" }) {
  return (
    <Modal onClose={onClose} size={size} closeOnBackdrop={false}>
      <Modal.Header>{title}</Modal.Header>
      <Modal.Body>{children}</Modal.Body>
    </Modal>
  );
}

export function AdminModalActions({
  onCancel,
  cancelText,
  submitText,
  disabled,
  submitVariant = "primary",
}) {
  return (
    <div className="mt-5 flex flex-wrap justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onCancel}
        className="rounded-xl"
      >
        <X size={15} aria-hidden="true" />
        {cancelText}
      </Button>
      <Button
        type="submit"
        variant={submitVariant}
        size="sm"
        disabled={disabled}
        className="rounded-xl"
      >
        {submitText}
      </Button>
    </div>
  );
}
