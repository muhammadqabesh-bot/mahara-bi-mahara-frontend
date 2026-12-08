import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileText,
  Files,
  ShieldAlert,
  Upload,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { DisputeStatus } from "../../constants/enums";
import { useAddDisputeEvidence, useDisputeDetails, useMyDisputes } from "../../hooks/useDisputes";
import { translateServerMessage } from "../../utils/translateServerMessage";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Modal from "../../components/ui/Modal";
import Pagination from "../../components/ui/Pagination";

const PAGE_LIMIT = 10;

const STATUS_KEYS = {
  [DisputeStatus.Open]: "open",
  [DisputeStatus.UnderReview]: "underReview",
  [DisputeStatus.Resolved]: "resolved",
  open: "open",
  underreview: "underReview",
  resolved: "resolved",
};

const STATUS_CLASSES = {
  open: "border-amber-200 bg-amber-50 text-amber-800",
  underReview: "border-violet-200 bg-violet-50 text-violet-800",
  resolved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  unknown: "border-neutral-200 bg-neutral-50 text-neutral-600",
};

function getStatusKey(status) {
  if (typeof status === "number" || /^\d+$/.test(String(status ?? ""))) {
    return STATUS_KEYS[Number(status)] || "unknown";
  }
  const normalized = String(status ?? "")
    .replace(/[\s_-]/g, "")
    .toLowerCase();
  return STATUS_KEYS[normalized] || "unknown";
}

function isClosedStatus(status) {
  return getStatusKey(status) === "resolved";
}

function formatDate(value, language) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(language === "en" ? "en-US" : "ar-SY", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function StatusBadge({ status }) {
  const { t } = useTranslation();
  const statusKey = getStatusKey(status);
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold ${STATUS_CLASSES[statusKey]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {t(`disputes.status.${statusKey}`)}
    </span>
  );
}

function getDecisionKey(decision) {
  const numeric = Number(decision);
  if (numeric === 1) return "learner";
  if (numeric === 2) return "teacher";
  if (numeric === 3) return "settlement";
  const normalized = String(decision ?? "")
    .replace(/[\s_-]/g, "")
    .toLowerCase();
  if (["learner", "infavoroflearner", "student"].includes(normalized)) return "learner";
  if (["teacher", "infavorofteacher"].includes(normalized)) return "teacher";
  if (["settlement", "sharedsettlement", "mutual"].includes(normalized)) return "settlement";
  return null;
}

function orderedByDate(items = []) {
  return [...items].sort(
    (left, right) =>
      new Date(left.createdAt || 0).getTime() -
      new Date(right.createdAt || 0).getTime(),
  );
}

function DetailsContent({ disputeId, language }) {
  const { t } = useTranslation();
  const detailsQuery = useDisputeDetails(disputeId);
  const evidenceMutation = useAddDisputeEvidence();
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const fileInputRef = useRef(null);
  const dispute = detailsQuery.data;
  const submissions = useMemo(
    () => orderedByDate(dispute?.submissions),
    [dispute?.submissions],
  );
  const evidence = useMemo(
    () => orderedByDate(dispute?.evidence),
    [dispute?.evidence],
  );
  const decisionKey = getDecisionKey(dispute?.adminDecision);
  const canAddEvidence = dispute && !isClosedStatus(dispute.status);

  const addFiles = (event) => {
    const selected = Array.from(event.target.files || []);
    setFiles((current) => [...current, ...selected]);
    evidenceMutation.reset();
    event.target.value = "";
  };

  const removeFile = (fileIndex) => {
    setFiles((current) => current.filter((_, index) => index !== fileIndex));
    evidenceMutation.reset();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const submitEvidence = (event) => {
    event.preventDefault();
    evidenceMutation.mutate(
      {
        disputeId,
        description,
        files,
      },
      {
        onSuccess: () => {
          setDescription("");
          setFiles([]);
          if (fileInputRef.current) fileInputRef.current.value = "";
        },
      },
    );
  };

  if (detailsQuery.isPending) {
    return (
      <p role="status" className="m-0 rounded-xl bg-primary-50 p-5 text-sm text-primary-800">
        {t("disputes.detailsLoading")}
      </p>
    );
  }

  if (detailsQuery.isError) {
    return (
      <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
        <p className="m-0">{t("disputes.detailsError", {
          message: translateServerMessage(detailsQuery.error.message, true),
        })}</p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="mt-3"
          onClick={() => detailsQuery.refetch()}
        >
          {t("disputes.retry")}
        </Button>
      </div>
    );
  }

  const evidenceError = evidenceMutation.error
    ? translateServerMessage(evidenceMutation.error.message, true)
    : "";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary-50/80 p-4">
        <div>
          <p className="m-0 text-xs font-bold text-neutral-500">
            {t("disputes.disputeNumber", { id: dispute.id })}
          </p>
          <p className="mb-0 mt-1 text-sm font-extrabold text-primary-900">
            {t("disputes.lessonNumber", { id: dispute.lessonId })}
          </p>
        </div>
        <StatusBadge status={dispute.status} />
      </div>

      <section>
        <h3 className="m-0 text-sm font-extrabold text-primary-900">
          {t("disputes.reason")}
        </h3>
        <p className="mb-0 mt-2 whitespace-pre-wrap rounded-xl border border-neutral-100 bg-neutral-50 p-3 text-sm leading-6 text-neutral-700">
          {dispute.reason || "—"}
        </p>
      </section>

      {(dispute.adminDecision || dispute.resolvedAt) && (
        <section className="grid gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 sm:grid-cols-2">
          <div>
            <p className="m-0 text-xs font-semibold text-neutral-500">{t("disputes.decision")}</p>
            <p className="mb-0 mt-1 text-sm font-bold text-emerald-900">
              {decisionKey ? t(`disputes.decisions.${decisionKey}`) : dispute.adminDecision || t("disputes.decisionPending")}
            </p>
          </div>
          {dispute.resolvedAt && (
            <div>
              <p className="m-0 text-xs font-semibold text-neutral-500">{t("disputes.resolvedAt")}</p>
              <p className="mb-0 mt-1 text-sm font-bold text-emerald-900">
                {formatDate(dispute.resolvedAt, language)}
              </p>
            </div>
          )}
        </section>
      )}

      <section>
        <h3 className="m-0 flex items-center gap-2 text-sm font-extrabold text-primary-900">
          <Files size={17} aria-hidden="true" />
          {t("disputes.submissionsAndEvidence")}
        </h3>
        <div className="mt-3 space-y-4">
          <div>
            <h4 className="m-0 text-xs font-bold text-neutral-600">{t("disputes.submissions")}</h4>
            {submissions.length ? (
              <ol className="m-0 mt-2 list-none space-y-2 border-s-2 border-primary-100 ps-4">
                {submissions.map((submission) => (
                  <li key={submission.id} className="relative rounded-xl border border-neutral-100 bg-white p-3">
                    <span className="absolute -start-[1.35rem] top-4 h-2 w-2 rounded-full bg-primary-500 ring-4 ring-white" />
                    <p className="m-0 whitespace-pre-wrap text-sm leading-6 text-neutral-700">{submission.content}</p>
                    <time className="mt-2 block text-[10px] text-neutral-400">
                      {formatDate(submission.createdAt, language)}
                    </time>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mb-0 mt-2 rounded-lg bg-neutral-50 p-3 text-xs text-neutral-500">{t("disputes.noSubmissions")}</p>
            )}
          </div>
          <div>
            <h4 className="m-0 text-xs font-bold text-neutral-600">{t("disputes.evidence")}</h4>
            {evidence.length ? (
              <ul className="m-0 mt-2 list-none space-y-2 p-0">
                {evidence.map((item) => {
                  const fileName = item.fileName || t("disputes.unknownFile");
                  return (
                    <li key={item.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-neutral-100 bg-white p-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent-50 text-accent-700">
                        <FileText size={17} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        {item.fileUrl ? (
                          <a
                            href={item.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t("disputes.downloadEvidence", { name: fileName })}
                            className="block truncate text-sm font-bold text-primary-700 underline decoration-primary-200 underline-offset-2 hover:text-primary-900"
                          >
                            {fileName}
                            <ArrowUpRight size={13} className="ms-1 inline-block" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="block truncate text-sm font-bold text-neutral-700">{fileName}</span>
                        )}
                        <time className="mt-1 block text-[10px] text-neutral-400">
                          {formatDate(item.createdAt, language)}
                        </time>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mb-0 mt-2 rounded-lg bg-neutral-50 p-3 text-xs text-neutral-500">{t("disputes.noEvidence")}</p>
            )}
          </div>
        </div>
      </section>

      {canAddEvidence ? (
        <section className="border-t border-neutral-100 pt-4">
          <h3 className="m-0 text-sm font-extrabold text-primary-900">{t("disputes.addEvidence")}</h3>
          <form onSubmit={submitEvidence} className="mt-3 space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-neutral-700">{t("disputes.evidenceDescription")}</span>
              <textarea
                required
                maxLength={2000}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  evidenceMutation.reset();
                }}
                rows={4}
                placeholder={t("disputes.evidencePlaceholder")}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm leading-6 text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
              <span className="mt-1 block text-end text-[10px] text-neutral-400">
                {t("disputes.characterCount", { count: description.length, max: 2000 })}
              </span>
            </label>

            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-primary-200 bg-primary-50/60 px-4 py-3 text-xs font-bold text-primary-700 transition hover:bg-primary-50 focus-within:outline-2 focus-within:outline-primary-600">
                <Upload size={15} aria-hidden="true" />
                {t("disputes.selectFiles")}
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={addFiles}
                  className="sr-only"
                />
              </label>
              {files.length > 0 && (
                <div className="mt-3">
                  <p className="mb-2 mt-0 text-xs font-bold text-neutral-600">{t("disputes.selectedFiles")}</p>
                  <ul className="m-0 list-none space-y-1.5 p-0">
                    {files.map((file, index) => (
                      <li key={`${file.name}-${file.lastModified}-${index}`} className="flex items-center gap-2 rounded-lg bg-neutral-50 px-3 py-2">
                        <FileText size={14} className="shrink-0 text-primary-600" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate text-xs text-neutral-700">{file.name}</span>
                        <button
                          type="button"
                          aria-label={t("disputes.removeFile", { name: file.name })}
                          onClick={() => removeFile(index)}
                          className="rounded px-1 text-xs font-bold text-rose-700 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-600"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {evidenceError && (
              <p role="alert" className="m-0 rounded-lg bg-rose-50 p-3 text-xs text-rose-800">
                {t("disputes.evidenceError", { message: evidenceError })}
              </p>
            )}
            {evidenceMutation.isSuccess && (
              <p role="status" className="m-0 rounded-lg bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                {evidenceMutation.data.feedbackMessage}
              </p>
            )}
            <Button
              type="submit"
              size="sm"
              disabled={!description.trim() || description.length > 2000}
              isLoading={evidenceMutation.isPending}
              className="w-full sm:w-auto"
            >
              {evidenceMutation.isPending ? t("disputes.sendingEvidence") : t("disputes.sendEvidence")}
            </Button>
          </form>
        </section>
      ) : (
        <p className="m-0 flex items-start gap-2 rounded-xl bg-neutral-50 p-3 text-xs leading-5 text-neutral-600">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
          {t("disputes.closedNotice")}
        </p>
      )}
    </div>
  );
}

export default function Disputes() {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(1);
  const [selectedDisputeId, setSelectedDisputeId] = useState(null);
  const disputesQuery = useMyDisputes({ page, limit: PAGE_LIMIT });
  const items = disputesQuery.data?.items || [];
  const totalCount = disputesQuery.data?.totalCount ?? 0;
  const totalPages = Math.ceil(totalCount / PAGE_LIMIT);
  const language = i18n.resolvedLanguage || i18n.language;

  return (
    <main
      dir={i18n.dir()}
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 py-7 sm:py-9"
    >
      <section className="relative isolate w-full overflow-hidden rounded-[1.6rem] bg-grad-royal px-5 py-6 text-white shadow-[0_18px_50px_-28px_rgba(51,21,81,0.65)] sm:px-8 sm:py-8">
        <div aria-hidden="true" className="pointer-events-none absolute -end-16 -top-24 -z-10 h-64 w-64 rounded-full border-[28px] border-white/[0.08]" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-accent-300">
              <ShieldAlert size={14} aria-hidden="true" />
              {t("disputes.eyebrow")}
            </p>
            <h1 className="m-0 text-2xl font-extrabold sm:text-3xl">{t("disputes.title")}</h1>
            <p className="mb-0 mt-2 text-sm leading-6 text-white/75">{t("disputes.description")}</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-accent-300">
              <ShieldAlert size={19} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-[10px] font-semibold text-white/70">{t("disputes.total")}</span>
              <span className="mt-0.5 block text-2xl font-extrabold leading-none">
                {disputesQuery.isPending ? "—" : totalCount.toLocaleString(language === "en" ? "en-US" : "ar-SY")}
              </span>
            </span>
          </div>
        </div>
      </section>

      {disputesQuery.isError ? (
        <Card className="px-5 py-10 text-center">
          <AlertCircle size={25} className="mx-auto text-rose-600" aria-hidden="true" />
          <p role="alert" className="mb-0 mt-3 text-sm font-semibold text-rose-800">
            {t("disputes.loadError", {
              message: translateServerMessage(disputesQuery.error.message, true),
            })}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="mt-4"
            onClick={() => disputesQuery.refetch()}
          >
            {t("disputes.retry")}
          </Button>
        </Card>
      ) : disputesQuery.isPending ? (
        <Card className="px-5 py-12 text-center">
          <span role="status" className="text-sm font-semibold text-neutral-600">{t("disputes.loading")}</span>
        </Card>
      ) : items.length ? (
        <section aria-labelledby="disputes-list-title">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="disputes-list-title" className="m-0 text-lg font-extrabold text-primary-900">{t("disputes.listTitle")}</h2>
            <p className="m-0 text-xs text-neutral-500">
              {t("disputes.showing", {
                from: (page - 1) * PAGE_LIMIT + 1,
                to: Math.min(page * PAGE_LIMIT, totalCount),
                total: totalCount,
              })}
            </p>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {items.map((dispute) => (
              <Card key={dispute.id} className="flex min-w-0 flex-col gap-4 border-neutral-100 p-4 shadow-sm transition hover:border-primary-100 hover:shadow-md sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="m-0 text-xs font-semibold text-neutral-500">
                      {t("disputes.disputeNumber", { id: dispute.id })}
                    </p>
                    <p className="mb-0 mt-1 text-base font-extrabold text-primary-900">
                      {t("disputes.lessonNumber", { id: dispute.lessonId })}
                    </p>
                  </div>
                  <StatusBadge status={dispute.status} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
                  <p className="m-0 inline-flex items-center gap-1.5 text-xs text-neutral-500">
                    <CalendarDays size={14} aria-hidden="true" />
                    {t("disputes.createdAt")}: {formatDate(dispute.createdAt, language)}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedDisputeId(dispute.id)}
                    className="min-w-0"
                  >
                    {t("disputes.details")}
                    <ChevronDown size={14} aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-5">
            <Pagination
              page={disputesQuery.data?.page ?? page}
              totalPages={totalPages}
              onPageChange={setPage}
              disabled={disputesQuery.isFetching}
            />
          </div>
        </section>
      ) : (
        <Card className="px-5 py-12 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-700">
            <ShieldAlert size={25} aria-hidden="true" />
          </span>
          <h2 className="mb-0 mt-4 text-base font-extrabold text-primary-900">{t("disputes.emptyTitle")}</h2>
          <p className="mx-auto mb-0 mt-2 max-w-lg text-sm leading-6 text-neutral-500">{t("disputes.emptyDescription")}</p>
          <Link
            to="/bookings"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary-700 px-5 text-sm font-bold text-white transition-colors hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
          >
            {t("disputes.viewLessons")}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </Card>
      )}

      {selectedDisputeId !== null && (
        <Modal onClose={() => setSelectedDisputeId(null)} size="lg">
          <Modal.Header>{t("disputes.detailsTitle", { id: selectedDisputeId })}</Modal.Header>
          <Modal.Body>
            <DetailsContent
              disputeId={selectedDisputeId}
              language={language}
            />
          </Modal.Body>
        </Modal>
      )}
    </main>
  );
}
