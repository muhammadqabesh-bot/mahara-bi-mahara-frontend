import { useMemo, useState } from "react";
import {
  AlertCircle,
  BrainCircuit,
  Check,
  Clock3,
  FileText,
  RefreshCw,
  Scale,
  ShieldAlert,
  UserRound,
  WalletCards,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { DisputeAIPriority, DisputeStatus } from "../../constants/enums";
import {
  AdminTable,
  AdminTableCell,
  adminControlClass,
} from "../../components/admin/AdminUI";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Modal from "../../components/ui/Modal";
import Pagination from "../../components/ui/Pagination";
import {
  useAdminDisputeDetails,
  useAdminDisputes,
  usePrioritizeAdminDisputes,
  useResolveAdminDispute,
  useUpdateAdminDisputeStatus,
} from "../../hooks/useAdminDisputes";
import { translateServerMessage } from "../../utils/translateServerMessage";

const PAGE_LIMIT = 20;

const COPY = {
  ar: {
    eyebrow: "مراجعة عادلة وقرارات موثقة",
    title: "إدارة النزاعات",
    description: "راجع إفادات الطرفين والأدلة، وتابع الرصيد المحجوز قبل اعتماد القرار.",
    prioritize: "تصنيف الأولويات بالذكاء الاصطناعي",
    prioritizing: "جاري التصنيف بالذكاء الاصطناعي...",
    prioritySuccess: "تم تحديث ترتيب أولويات النزاعات النشطة.",
    priorityError: "تعذّر تصنيف الأولويات: {{message}}",
    filters: "تصفية النزاعات",
    allPriorities: "كل الأولويات",
    allStatuses: "كل الحالات",
    lessonId: "رقم الدرس",
    lessonIdPlaceholder: "ابحث برقم الدرس",
    fromDate: "من تاريخ",
    toDate: "إلى تاريخ",
    reset: "إعادة تعيين",
    results: "{{count}} نزاع",
    loading: "جارٍ تحميل النزاعات...",
    loadError: "تعذّر تحميل النزاعات: {{message}}",
    retry: "إعادة المحاولة",
    empty: "لا توجد نزاعات تطابق الفلاتر الحالية.",
    columns: {
      dispute: "النزاع",
      lesson: "الدرس",
      teacher: "المدرّس",
      learner: "المتعلّم",
      priority: "أولوية AI",
      status: "الحالة",
      opened: "تاريخ الفتح",
      actions: "الإجراء",
    },
    unknown: "غير معروف",
    unclassified: "غير مصنّف",
    priorities: {
      Critical: "عاجل",
      High: "مرتفع",
      Medium: "متوسط",
      Low: "منخفض",
    },
    statuses: {
      "1": "مفتوح",
      "2": "قيد المراجعة",
      "3": "تم الحل",
    },
    review: "مراجعة وحسم النزاع",
    detailsTitle: "مراجعة النزاع #{{id}}",
    detailsLoading: "جارٍ تحميل ملف النزاع...",
    detailsError: "تعذّر تحميل التفاصيل: {{message}}",
    lessonAndHold: "بيانات الدرس والرصيد المحجوز",
    skill: "المهارة",
    lessonDate: "موعد الدرس",
    duration: "المدة",
    hours: "{{count}} ساعة",
    totalCost: "التكلفة الإجمالية",
    heldAmount: "الرصيد المحجوز",
    aiAnalysis: "تحليل أولوية الذكاء الاصطناعي",
    aiReason: "سبب التصنيف",
    disputeReason: "سبب فتح النزاع",
    submissions: "إفادات وأدلة الطرفين",
    learner: "المتعلّم",
    teacher: "المدرّس",
    noSubmissions: "لا توجد إفادات مرفوعة.",
    fileFallback: "ملف إثبات",
    statusAction: "تغيير حالة النزاع",
    selectStatus: "اختر الحالة",
    updateStatus: "تحديث الحالة",
    statusSuccess: "تم تحديث حالة النزاع.",
    statusError: "تعذّر تحديث الحالة: {{message}}",
    finalDecision: "القرار النهائي والتسوية المالية",
    learnerOption: "لصالح المتعلّم",
    learnerHint: "إعادة كامل المبلغ للمتعلّم",
    teacherOption: "لصالح المدرّس",
    teacherHint: "تحويل كامل المبلغ للمدرّس",
    sharedOption: "تسوية مشتركة",
    sharedHint: "توزيع الرصيد المحجوز بين الطرفين",
    teacherAmount: "حصة المدرّس",
    learnerAmount: "حصة المتعلّم",
    enterAmount: "أدخل المبلغ",
    resolve: "اعتماد القرار وحسم النزاع",
    resolving: "جارٍ اعتماد القرار...",
    resolveSuccess: "تم اعتماد القرار وحسم النزاع.",
    resolveError: "تعذّر حسم النزاع: {{message}}",
    confirmResolve: "هل أنت متأكد من اعتماد هذا القرار؟ لا يمكن التراجع عن تسوية الرصيد.",
    invalidTeacherAmount: "أدخل حصة للمدرّس أكبر من صفر ولا تتجاوز الرصيد المحجوز.",
    resolved: "تم حسم هذا النزاع ولا يمكن إجراء تغييرات إضافية.",
    refreshed: "تم تحديث البيانات.",
  },
  en: {
    eyebrow: "Fair review, documented decisions",
    title: "Dispute management",
    description: "Review both parties’ statements and evidence, and check held funds before deciding.",
    prioritize: "Prioritize with AI",
    prioritizing: "Prioritizing disputes with AI...",
    prioritySuccess: "Active disputes have been reprioritized.",
    priorityError: "Could not prioritize disputes: {{message}}",
    filters: "Filter disputes",
    allPriorities: "All priorities",
    allStatuses: "All statuses",
    lessonId: "Lesson ID",
    lessonIdPlaceholder: "Search by lesson ID",
    fromDate: "From date",
    toDate: "To date",
    reset: "Reset filters",
    results: "{{count}} disputes",
    loading: "Loading disputes...",
    loadError: "Could not load disputes: {{message}}",
    retry: "Try again",
    empty: "No disputes match the current filters.",
    columns: {
      dispute: "Dispute",
      lesson: "Lesson",
      teacher: "Teacher",
      learner: "Learner",
      priority: "AI priority",
      status: "Status",
      opened: "Opened",
      actions: "Action",
    },
    unknown: "Unknown",
    unclassified: "Unclassified",
    priorities: {
      Critical: "Critical",
      High: "High",
      Medium: "Medium",
      Low: "Low",
    },
    statuses: {
      "1": "Open",
      "2": "Under review",
      "3": "Resolved",
    },
    review: "Review and resolve",
    detailsTitle: "Review dispute #{{id}}",
    detailsLoading: "Loading dispute file...",
    detailsError: "Could not load dispute details: {{message}}",
    lessonAndHold: "Lesson and held funds",
    skill: "Skill",
    lessonDate: "Lesson date",
    duration: "Duration",
    hours: "{{count}} hours",
    totalCost: "Total cost",
    heldAmount: "Held balance",
    aiAnalysis: "AI priority analysis",
    aiReason: "Classification reason",
    disputeReason: "Reason for opening",
    submissions: "Statements and evidence",
    learner: "Learner",
    teacher: "Teacher",
    noSubmissions: "No statements have been submitted.",
    fileFallback: "Evidence file",
    statusAction: "Change dispute status",
    selectStatus: "Select a status",
    updateStatus: "Update status",
    statusSuccess: "Dispute status updated.",
    statusError: "Could not update status: {{message}}",
    finalDecision: "Final decision and settlement",
    learnerOption: "In favor of learner",
    learnerHint: "Refund the full amount to the learner",
    teacherOption: "In favor of teacher",
    teacherHint: "Transfer the full amount to the teacher",
    sharedOption: "Shared settlement",
    sharedHint: "Split the held balance between both parties",
    teacherAmount: "Teacher’s share",
    learnerAmount: "Learner’s share",
    enterAmount: "Enter amount",
    resolve: "Approve decision and resolve",
    resolving: "Applying decision...",
    resolveSuccess: "Decision approved and dispute resolved.",
    resolveError: "Could not resolve dispute: {{message}}",
    confirmResolve: "Are you sure you want to approve this decision? The settlement cannot be reversed.",
    invalidTeacherAmount: "Enter a teacher share greater than zero and no more than the held balance.",
    resolved: "This dispute is resolved and can no longer be changed.",
    refreshed: "Data updated.",
  },
};

const PRIORITY_CLASSES = {
  Critical: "border-rose-200 bg-rose-50 text-rose-800",
  High: "border-orange-200 bg-orange-50 text-orange-800",
  Medium: "border-amber-200 bg-amber-50 text-amber-800",
  Low: "border-sky-200 bg-sky-50 text-sky-800",
};

const STATUS_CLASSES = {
  [DisputeStatus.Open]: "border-amber-200 bg-amber-50 text-amber-800",
  [DisputeStatus.UnderReview]: "border-violet-200 bg-violet-50 text-violet-800",
  [DisputeStatus.Resolved]: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

const STATUS_OPTIONS = [
  DisputeStatus.Open,
  DisputeStatus.UnderReview,
  DisputeStatus.Resolved,
];

const EMPTY_FILTERS = {
  AIPriority: "",
  status: "",
  lessonId: "",
  fromDate: "",
  toDate: "",
};

function formatDate(value, language) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString(language === "en" ? "en-US" : "ar-SY", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function PriorityBadge({ priority, t }) {
  if (!priority) {
    return (
      <span className="inline-flex whitespace-nowrap rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[10px] font-bold text-neutral-500">
        {t("unclassified")}
      </span>
    );
  }
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${PRIORITY_CLASSES[priority] || PRIORITY_CLASSES.Low}`}>
      {t(`priorities.${priority}`)}
    </span>
  );
}

function StatusBadge({ status, t }) {
  const normalizedStatus = Number(status);
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-bold ${STATUS_CLASSES[normalizedStatus] || "border-neutral-200 bg-neutral-50 text-neutral-600"}`}>
      {t(`statuses.${normalizedStatus}`, { defaultValue: t("unknown") })}
    </span>
  );
}

function ReviewModal({ disputeId, onClose, language, t }) {
  const detailsQuery = useAdminDisputeDetails(disputeId);
  const statusMutation = useUpdateAdminDisputeStatus();
  const resolveMutation = useResolveAdminDispute();
  const dispute = detailsQuery.data;
  const [status, setStatus] = useState("");
  const [decision, setDecision] = useState("");
  const [teacherAmount, setTeacherAmount] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [actionError, setActionError] = useState("");
  const resolved = Number(dispute?.status) === DisputeStatus.Resolved;
  const heldAmount = Number(dispute?.balanceHold?.amount) || 0;
  const numericTeacherAmount = Number(teacherAmount);
  const validSharedAmount =
    Number.isFinite(numericTeacherAmount) &&
    numericTeacherAmount > 0 &&
    numericTeacherAmount <= heldAmount;
  const sortedSubmissions = useMemo(
    () =>
      [...(dispute?.submissions || [])].sort(
        (left, right) =>
          new Date(left.createdAt || 0).getTime() -
          new Date(right.createdAt || 0).getTime(),
      ),
    [dispute?.submissions],
  );

  const updateStatus = async (event) => {
    event.preventDefault();
    setFeedback(null);
    setActionError("");
    try {
      const result = await statusMutation.mutateAsync({
        disputeId,
        status: Number(status),
      });
      setFeedback({ type: "success", message: result.feedbackMessage });
      setStatus(String(result.data.status));
    } catch (error) {
      setActionError(
        t("statusError", {
          message: translateServerMessage(error.message, true),
        }),
      );
    }
  };

  const resolveDispute = async (event) => {
    event.preventDefault();
    setFeedback(null);
    setActionError("");
    if (decision === "Shared" && !validSharedAmount) {
      setActionError(t("invalidTeacherAmount"));
      return;
    }
    if (!decision || !window.confirm(t("confirmResolve"))) return;

    try {
      const result = await resolveMutation.mutateAsync({
        disputeId,
        decision,
        ...(decision === "Shared" ? { teacherAmount: numericTeacherAmount } : {}),
      });
      setFeedback({ type: "success", message: result.feedbackMessage });
      setDecision("");
      setTeacherAmount("");
    } catch (error) {
      setActionError(
        t("resolveError", {
          message: translateServerMessage(error.message, true),
        }),
      );
    }
  };

  const mutationError = statusMutation.error || resolveMutation.error;
  const errorMessage = actionError || (mutationError
    ? translateServerMessage(mutationError.message, true)
    : "");

  return (
    <Modal onClose={onClose} size="lg">
      <Modal.Header>{t("detailsTitle", { id: disputeId })}</Modal.Header>
      <Modal.Body>
        {detailsQuery.isPending ? (
          <p role="status" className="m-0 rounded-xl bg-primary-50 p-5 text-sm text-primary-800">
            {t("detailsLoading")}
          </p>
        ) : detailsQuery.isError ? (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <p className="m-0">
              {t("detailsError", {
                message: translateServerMessage(detailsQuery.error.message, true),
              })}
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-3"
              onClick={() => detailsQuery.refetch()}
            >
              <RefreshCw size={14} aria-hidden="true" />
              {t("retry")}
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <section className="rounded-2xl border border-primary-100 bg-primary-50/60 p-4">
              <h3 className="m-0 flex items-center gap-2 text-sm font-extrabold text-primary-900">
                <WalletCards size={17} aria-hidden="true" />
                {t("lessonAndHold")}
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <InfoItem label={t("columns.lesson")} value={`#${dispute.lesson?.id ?? dispute.lessonId ?? "—"}`} />
                <InfoItem label={t("skill")} value={dispute.lesson?.skill || t("unknown")} />
                <InfoItem label={t("lessonDate")} value={formatDate(dispute.lesson?.lessonDate, language)} />
                <InfoItem label={t("duration")} value={t("hours", { count: dispute.lesson?.durationHours ?? 0 })} />
                <InfoItem label={t("totalCost")} value={formatMoney(dispute.lesson?.totalCost, language)} />
                <InfoItem label={t("heldAmount")} value={formatMoney(dispute.balanceHold?.amount, language)} highlight />
              </div>
              <div className="mt-3 grid gap-2 rounded-xl bg-white/80 p-3 sm:grid-cols-2">
                <PersonItem icon={UserRound} label={t("teacher")} name={dispute.teacher?.fullName} id={dispute.teacher?.id} />
                <PersonItem icon={UserRound} label={t("learner")} name={dispute.learner?.fullName} id={dispute.learner?.id} />
              </div>
            </section>

            <section className="rounded-2xl border border-violet-100 bg-violet-50/50 p-4">
              <h3 className="m-0 flex items-center gap-2 text-sm font-extrabold text-primary-900">
                <BrainCircuit size={17} aria-hidden="true" />
                {t("aiAnalysis")}
              </h3>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <PriorityBadge priority={dispute.aiPriority} t={t} />
                {dispute.aiPriorityUpdatedAt && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-neutral-500">
                    <Clock3 size={12} aria-hidden="true" />
                    {formatDate(dispute.aiPriorityUpdatedAt, language)}
                  </span>
                )}
              </div>
              <InfoText label={t("aiReason")} value={dispute.aiPriorityReason} />
              <InfoText label={t("disputeReason")} value={dispute.reason} />
            </section>

            <section>
              <h3 className="m-0 flex items-center gap-2 text-sm font-extrabold text-primary-900">
                <FileText size={17} aria-hidden="true" />
                {t("submissions")}
              </h3>
              {sortedSubmissions.length ? (
                <ol className="m-0 mt-3 list-none space-y-3 border-s-2 border-primary-100 ps-4">
                  {sortedSubmissions.map((submission) => {
                    const isLearner = String(submission.userRole).toLowerCase() === "learner";
                    return (
                      <li key={submission.id} className="relative rounded-xl border border-neutral-100 bg-white p-3">
                        <span className="absolute -start-[1.35rem] top-4 h-2 w-2 rounded-full bg-primary-500 ring-4 ring-white" />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${isLearner ? "bg-sky-50 text-sky-800" : "bg-violet-50 text-violet-800"}`}>
                            {isLearner ? t("learner") : t("teacher")}
                            {submission.userId ? ` · #${submission.userId}` : ""}
                          </span>
                          <time className="text-[10px] text-neutral-400">{formatDate(submission.createdAt, language)}</time>
                        </div>
                        <p className="mb-0 mt-2 whitespace-pre-wrap text-sm leading-6 text-neutral-700">{submission.content}</p>
                        {Array.isArray(submission.evidence) && submission.evidence.length > 0 && (
                          <ul className="m-0 mt-3 flex flex-wrap gap-2 p-0">
                            {submission.evidence.map((file) => (
                              <li key={file.id} className="list-none">
                                {file.fileUrl ? (
                                  <a
                                    href={file.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-primary-100 bg-primary-50 px-2.5 py-1.5 text-[10px] font-bold text-primary-700 hover:bg-primary-100"
                                  >
                                    <FileText size={13} aria-hidden="true" />
                                    <span className="max-w-48 truncate">{file.fileName || t("fileFallback")}</span>
                                  </a>
                                ) : (
                                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-neutral-50 px-2.5 py-1.5 text-[10px] text-neutral-600">
                                    <FileText size={13} aria-hidden="true" />
                                    <span className="max-w-48 truncate">{file.fileName || t("fileFallback")}</span>
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="mb-0 mt-3 rounded-xl bg-neutral-50 p-4 text-xs text-neutral-500">{t("noSubmissions")}</p>
              )}
            </section>

            {feedback && (
              <p role="status" className="m-0 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                <Check size={14} className="me-1 inline-block" aria-hidden="true" />
                {feedback.message}
              </p>
            )}
            {errorMessage && (
              <p role="alert" className="m-0 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800">
                {errorMessage}
              </p>
            )}

            {resolved ? (
              <p className="m-0 rounded-xl bg-neutral-50 p-3 text-xs text-neutral-600">{t("resolved")}</p>
            ) : (
              <div className="grid gap-4 border-t border-neutral-100 pt-4 lg:grid-cols-2">
                <section className="rounded-xl border border-neutral-100 p-4">
                  <h3 className="m-0 text-sm font-extrabold text-primary-900">{t("statusAction")}</h3>
                  <form onSubmit={updateStatus} className="mt-3 space-y-3">
                    <select
                      required
                      value={status || String(dispute.status ?? "")}
                      onChange={(event) => {
                        setStatus(event.target.value);
                        setFeedback(null);
                        setActionError("");
                      }}
                      className={adminControlClass}
                    >
                      <option value="">{t("selectStatus")}</option>
                      {STATUS_OPTIONS.map((statusValue) => (
                        <option key={statusValue} value={statusValue}>
                          {t(`statuses.${statusValue}`)}
                        </option>
                      ))}
                    </select>
                    <Button type="submit" size="sm" disabled={!status || Number(status) === Number(dispute.status)} isLoading={statusMutation.isPending} className="w-full sm:w-auto">
                      {t("updateStatus")}
                    </Button>
                  </form>
                </section>

                <section className="rounded-xl border border-neutral-100 p-4">
                  <h3 className="m-0 text-sm font-extrabold text-primary-900">{t("finalDecision")}</h3>
                  <form onSubmit={resolveDispute} className="mt-3 space-y-3">
                    <div className="grid gap-2">
                      {[
                        ["Learner", "learnerOption", "learnerHint"],
                        ["Teacher", "teacherOption", "teacherHint"],
                        ["Shared", "sharedOption", "sharedHint"],
                      ].map(([value, labelKey, hintKey]) => (
                        <label key={value} className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${decision === value ? "border-primary-300 bg-primary-50" : "border-neutral-100 hover:border-primary-100"}`}>
                          <input
                            type="radio"
                            name={`decision-${disputeId}`}
                            value={value}
                            checked={decision === value}
                            onChange={(event) => {
                              setDecision(event.target.value);
                              setFeedback(null);
                              setActionError("");
                            }}
                            className="mt-0.5 accent-primary-700"
                          />
                          <span>
                            <span className="block text-xs font-extrabold text-primary-900">{t(labelKey)}</span>
                            <span className="mt-0.5 block text-[10px] leading-4 text-neutral-500">{t(hintKey)}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                    {decision === "Shared" && (
                      <div className="space-y-2 rounded-xl bg-accent-50/70 p-3">
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-bold text-neutral-700">{t("teacherAmount")}</span>
                          <input
                            type="number"
                            min="0.01"
                            max={heldAmount}
                            step="0.01"
                            required
                            value={teacherAmount}
                            onChange={(event) => {
                              setTeacherAmount(event.target.value);
                              setActionError("");
                            }}
                            placeholder={t("enterAmount")}
                            className={adminControlClass}
                          />
                        </label>
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="text-neutral-600">{t("learnerAmount")}</span>
                          <span className="font-extrabold text-primary-900">
                            {validSharedAmount ? formatMoney(heldAmount - numericTeacherAmount, language) : "—"}
                          </span>
                        </div>
                      </div>
                    )}
                    <Button
                      type="submit"
                      size="sm"
                      variant="secondary"
                      disabled={!decision || (decision === "Shared" && !validSharedAmount)}
                      isLoading={resolveMutation.isPending}
                      className="w-full"
                    >
                      <Scale size={15} aria-hidden="true" />
                      {resolveMutation.isPending ? t("resolving") : t("resolve")}
                    </Button>
                  </form>
                </section>
              </div>
            )}
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}

function InfoItem({ label, value, highlight = false }) {
  return (
    <div className="min-w-0 rounded-xl bg-white/80 p-3">
      <p className="m-0 text-[10px] font-semibold text-neutral-500">{label}</p>
      <p className={`mb-0 mt-1 truncate text-sm font-extrabold ${highlight ? "text-accent-700" : "text-primary-900"}`}>{value}</p>
    </div>
  );
}

function PersonItem({ icon: Icon, label, name, id }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Icon size={15} className="shrink-0 text-primary-600" aria-hidden="true" />
      <p className="m-0 min-w-0 truncate text-xs text-neutral-600">
        <span className="font-bold text-neutral-500">{label}: </span>
        <span className="font-extrabold text-primary-900">{name || "—"}</span>
        {id ? <span className="ms-1 text-neutral-400">#{id}</span> : null}
      </p>
    </div>
  );
}

function InfoText({ label, value }) {
  if (!value) return null;
  return (
    <div className="mt-3 rounded-xl bg-white/80 p-3">
      <p className="m-0 text-[10px] font-semibold text-neutral-500">{label}</p>
      <p className="mb-0 mt-1 whitespace-pre-wrap text-xs leading-5 text-neutral-700">{value}</p>
    </div>
  );
}

function formatMoney(value, language) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return `${amount.toLocaleString(language === "en" ? "en-US" : "ar-SY")} SYP`;
}

export default function AdminDisputes() {
  const { i18n } = useTranslation();
  const language = (i18n.resolvedLanguage || i18n.language || "ar").startsWith("en") ? "en" : "ar";
  const t = (key, values = {}) => {
    const template = key.split(".").reduce((object, part) => object?.[part], COPY[language]);
    if (typeof template !== "string") return key;
    return template.replace(/\{\{(\w+)\}\}/g, (_match, name) =>
      String(values[name] ?? `{{${name}}}`),
    );
  };
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [selectedDisputeId, setSelectedDisputeId] = useState(null);
  const [priorityFeedback, setPriorityFeedback] = useState(null);
  const [priorityError, setPriorityError] = useState("");
  const priorityMutation = usePrioritizeAdminDisputes();
  const filterParams = useMemo(
    () => ({
      ...filters,
      page,
      limit: PAGE_LIMIT,
      lessonId: filters.lessonId.trim() ? Number(filters.lessonId) : "",
    }),
    [filters, page],
  );
  const disputesQuery = useAdminDisputes(filterParams);
  const items = disputesQuery.data?.items || [];
  const totalCount = disputesQuery.data?.totalCount ?? 0;
  const totalPages = Math.ceil(totalCount / PAGE_LIMIT);

  const setFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const prioritize = async () => {
    setPriorityFeedback(null);
    setPriorityError("");
    try {
      const result = await priorityMutation.mutateAsync();
      setPriorityFeedback(
        result.feedbackMessage || t("prioritySuccess"),
      );
    } catch (error) {
      setPriorityError(
        t("priorityError", {
          message: translateServerMessage(error.message, true),
        }),
      );
    }
  };

  const columns = [
    t("columns.dispute"),
    t("columns.lesson"),
    t("columns.teacher"),
    t("columns.learner"),
    t("columns.priority"),
    t("columns.status"),
    t("columns.opened"),
    t("columns.actions"),
  ];

  return (
    <main
      dir={i18n.dir()}
      className="mx-auto w-full max-w-[1500px] space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
    >
      <section className="relative isolate overflow-hidden rounded-[1.6rem] bg-grad-royal px-5 py-6 text-white shadow-[0_18px_50px_-28px_rgba(51,21,81,0.75)] sm:px-8 sm:py-7">
        <div aria-hidden="true" className="pointer-events-none absolute -end-20 -top-28 -z-10 h-72 w-72 rounded-full border-[30px] border-white/[0.07]" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-accent-300">
              <ShieldAlert size={14} aria-hidden="true" />
              {t("eyebrow")}
            </p>
            <h1 className="m-0 text-2xl font-extrabold sm:text-3xl">{t("title")}</h1>
            <p className="mb-0 mt-2 text-sm leading-6 text-white/75">{t("description")}</p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={prioritize}
            disabled={priorityMutation.isPending}
            isLoading={priorityMutation.isPending}
            className="h-11 w-full shrink-0 rounded-xl px-4 text-xs font-extrabold shadow-md shadow-primary-950/15 sm:w-auto sm:text-sm"
          >
            <BrainCircuit size={17} aria-hidden="true" />
            {priorityMutation.isPending ? t("prioritizing") : t("prioritize")}
          </Button>
        </div>
      </section>

      {(priorityFeedback || priorityError) && (
        <p
          role={priorityError ? "alert" : "status"}
          className={`m-0 rounded-xl border px-4 py-3 text-sm ${priorityError ? "border-rose-200 bg-rose-50 text-rose-900" : "border-emerald-200 bg-emerald-50 text-emerald-900"}`}
        >
          {priorityError || priorityFeedback}
        </p>
      )}

      <Card className="border-neutral-100 p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-sm font-extrabold text-primary-900">{t("filters")}</h2>
          <p className="m-0 text-xs text-neutral-500">{t("results", { count: totalCount })}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-bold text-neutral-600">{t("columns.priority")}</span>
            <select
              value={filters.AIPriority}
              onChange={(event) => setFilter("AIPriority", event.target.value)}
              className={adminControlClass}
            >
              <option value="">{t("allPriorities")}</option>
              {Object.values(DisputeAIPriority).map((priority) => (
                <option key={priority} value={priority}>{t(`priorities.${priority}`)}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-bold text-neutral-600">{t("columns.status")}</span>
            <select
              value={filters.status}
              onChange={(event) => setFilter("status", event.target.value)}
              className={adminControlClass}
            >
              <option value="">{t("allStatuses")}</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>{t(`statuses.${status}`)}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-bold text-neutral-600">{t("lessonId")}</span>
            <input
              type="number"
              min="1"
              value={filters.lessonId}
              onChange={(event) => setFilter("lessonId", event.target.value)}
              placeholder={t("lessonIdPlaceholder")}
              className={adminControlClass}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-bold text-neutral-600">{t("fromDate")}</span>
            <input
              type="date"
              value={filters.fromDate}
              onChange={(event) => setFilter("fromDate", event.target.value)}
              className={adminControlClass}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-bold text-neutral-600">{t("toDate")}</span>
            <input
              type="date"
              value={filters.toDate}
              onChange={(event) => setFilter("toDate", event.target.value)}
              className={adminControlClass}
            />
          </label>
        </div>
        <div className="mt-3 flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="xsm"
            onClick={() => {
              setFilters(EMPTY_FILTERS);
              setPage(1);
            }}
            disabled={Object.values(filters).every((value) => !value)}
            className="rounded-lg"
          >
            <RefreshCw size={13} aria-hidden="true" />
            {t("reset")}
          </Button>
        </div>
      </Card>

      {disputesQuery.isError && !disputesQuery.data ? (
        <Card className="px-5 py-10 text-center">
          <AlertCircle size={23} className="mx-auto text-error" aria-hidden="true" />
          <p role="alert" className="mb-0 mt-3 text-sm font-semibold text-rose-800">
            {t("loadError", {
              message: translateServerMessage(disputesQuery.error.message, true),
            })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => disputesQuery.refetch()}
            className="mt-4 rounded-xl"
          >
            <RefreshCw size={14} aria-hidden="true" />
            {t("retry")}
          </Button>
        </Card>
      ) : disputesQuery.isPending ? (
        <Card className="px-5 py-12 text-center">
          <span role="status" className="text-sm font-semibold text-neutral-600">{t("loading")}</span>
        </Card>
      ) : (
        <>
          {disputesQuery.isError && (
            <p role="alert" className="m-0 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900">
              {t("loadError", {
                message: translateServerMessage(disputesQuery.error.message, true),
              })}
            </p>
          )}
          <AdminTable columns={columns} empty={!items.length} emptyText={t("empty")}>
            {items.map((dispute) => (
              <tr key={dispute.id} className="transition-colors hover:bg-primary-50/40">
                <AdminTableCell className="font-extrabold text-primary-900">#{dispute.id}</AdminTableCell>
                <AdminTableCell className="font-semibold">#{dispute.lessonId}</AdminTableCell>
                <AdminTableCell>{dispute.teacher?.fullName || t("unknown")}</AdminTableCell>
                <AdminTableCell>{dispute.learner?.fullName || t("unknown")}</AdminTableCell>
                <AdminTableCell>
                  <div className="min-w-32">
                    <PriorityBadge priority={dispute.aiPriority} t={t} />
                    {dispute.aiPriorityReason && (
                      <p className="mb-0 mt-1 max-w-48 text-[10px] leading-4 text-neutral-500" title={dispute.aiPriorityReason}>
                        {dispute.aiPriorityReason}
                      </p>
                    )}
                  </div>
                </AdminTableCell>
                <AdminTableCell><StatusBadge status={dispute.status} t={t} /></AdminTableCell>
                <AdminTableCell className="whitespace-nowrap text-xs">
                  {formatDate(dispute.createdAt, language)}
                </AdminTableCell>
                <AdminTableCell>
                  <Button
                    type="button"
                    size="xsm"
                    onClick={() => setSelectedDisputeId(dispute.id)}
                    className="min-w-0 whitespace-nowrap rounded-lg px-3"
                  >
                    {t("review")}
                  </Button>
                </AdminTableCell>
              </tr>
            ))}
          </AdminTable>
          {totalPages > 1 && (
            <Pagination
              page={disputesQuery.data?.page ?? page}
              totalPages={totalPages}
              onPageChange={setPage}
              disabled={disputesQuery.isFetching}
            />
          )}
        </>
      )}

      {selectedDisputeId !== null && (
        <ReviewModal
          key={selectedDisputeId}
          disputeId={selectedDisputeId}
          language={language}
          t={t}
          onClose={() => setSelectedDisputeId(null)}
        />
      )}
    </main>
  );
}
