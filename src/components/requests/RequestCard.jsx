import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CalendarClock,
  CalendarPlus,
  Check,
  CircleDollarSign,
  Copy,
  Link2,
  MessageCircle,
  Phone,
  Send,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Chip from "../ui/Chip";
import TeacherAvatar from "../ui/TeacherAvatar";
import { normalizeConnectRequestStatus } from "../../constants/enums";

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-800",
  accepted: "bg-sky-50 text-sky-800",
  in_progress: "bg-violet-50 text-violet-800",
  rejected: "bg-rose-50 text-rose-800",
  cancelled: "bg-neutral-100 text-neutral-700",
  expired: "bg-neutral-100 text-neutral-700",
  completed: "bg-emerald-50 text-emerald-800",
};
const STATUS_KEYS = {
  Pending: "pending",
  Accepted: "accepted",
  InProgress: "in_progress",
  Rejected: "rejected",
  Cancelled: "cancelled",
  Expired: "expired",
  Completed: "completed",
};

function formatRequestDate(value, language) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(language === "en" ? "en-US" : "ar-SY", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function RequestCard({
  request,
  direction,
  contacts,
  onAccept,
  onReject,
  onCancel,
  onCreateLesson,
  onShowLessons,
  actionPending = false,
}) {
  const { t, i18n } = useTranslation();
  const [copiedUrl, setCopiedUrl] = useState("");
  const [copyError, setCopyError] = useState("");
  const normalizedStatus =
    normalizeConnectRequestStatus(request.status) ??
    Object.keys(STATUS_KEYS).find((key) => STATUS_KEYS[key] === request.statusKey);
  const statusKey = STATUS_KEYS[normalizedStatus] || "pending";
  const canCreateLesson =
    direction === "received" &&
    ["accepted", "in_progress"].includes(statusKey);
  const canViewLessons =
    request.linkedLessons.length > 0 ||
    (direction === "received" &&
    (statusKey === "accepted" || statusKey === "in_progress"));
  const statusMessageKey =
    direction === "sent"
    ? statusKey === "pending"
        ? "requests.sentPendingHint"
      : statusKey === "accepted"
          ? "requests.sentAcceptedHint"
        : statusKey === "in_progress"
            ? "requests.sentProgressHint"
            : null
      : null;
  const requestContacts = contacts ?? request.contacts;
  const hasContactsResponse =
    requestContacts !== undefined && requestContacts !== null;
  const otherPartyContacts =
    direction === "received"
      ? requestContacts?.learner
      : requestContacts?.teacher;
  const contactLinks = (Array.isArray(otherPartyContacts) ? otherPartyContacts : [])
    .map((link) => {
      const url = link?.url ?? link?.value ?? link?.link ?? "";
      const platform = link?.platform ?? link?.name ?? link?.type ?? "";
      try {
        const parsedUrl = new URL(url);
        if (!["http:", "https:"].includes(parsedUrl.protocol)) return null;
      } catch {
        return null;
      }
      return { url, platform: String(platform).trim() };
    })
    .filter(Boolean);

  const copyContact = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setCopyError("");
    } catch {
      setCopyError(t("requests.copyContactError"));
    }
  };

  const getContactIcon = (platform) => {
    const normalized = platform.toLowerCase();
    if (normalized.includes("telegram")) return Send;
    if (normalized.includes("whatsapp")) return Phone;
    if (normalized.includes("linkedin")) return Link2;
    return MessageCircle;
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <TeacherAvatar
            src={request.otherUser?.profileImage ?? request.other.profileImage}
            name={request.otherUser?.fullName ?? request.other.fullName}
            className="h-12 w-12 rounded-full object-cover"
          />
          <div className="min-w-0">
            {request.otherUser?.id || request.other.id ? (
              <Link
                to={`/teachers/${request.otherUser?.id ?? request.other.id}`}
                className="block truncate text-sm font-extrabold text-primary-800 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
              >
                {request.otherUser?.fullName ??
                  request.other.fullName ??
                  t("requests.unknownPerson")}
              </Link>
            ) : (
              <p className="m-0 truncate text-sm font-extrabold text-primary-800">
                {request.otherUser?.fullName ??
                  request.other.fullName ??
                  t("requests.unknownPerson")}
              </p>
            )}
            {request.other.governorate && (
              <p className="mb-0 mt-1 truncate text-xs text-neutral-500">
                {request.other.governorate}
              </p>
            )}
          </div>
        </div>
        <Chip
          size="sm"
          className={`shrink-0 ${STATUS_STYLES[statusKey] || "bg-neutral-100 text-neutral-700"}`}
        >
          {t(`requests.status.${statusKey}`)}
        </Chip>
      </div>

      <div className="mt-4 border-t border-neutral-100 pt-4">
        <h2 className="m-0 text-base font-extrabold text-primary-800">
          {request.skillName || t("requests.unknownSkill")}
        </h2>
        {request.message && (
          <p className="mb-0 mt-2 whitespace-pre-wrap text-sm leading-6 text-neutral-600">
            {request.message}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-600">
          <span className="inline-flex items-center gap-1.5 font-bold text-neutral-800">
            <CircleDollarSign size={15} className="text-primary-600" aria-hidden="true" />
            {request.hourlyRate > 0
              ? t("requests.hourlyRate", {
                  amount: Number(request.hourlyRate).toLocaleString("en-US"),
                })
              : t("requests.rateUnavailable")}
          </span>
          <span>{t("requests.contactIsFree")}</span>
        </div>
      </div>

      <div className="mt-4 grid gap-2 rounded-xl bg-neutral-50 px-3 py-3 text-xs text-neutral-600 sm:grid-cols-2">
        <p className="m-0 inline-flex items-start gap-2">
          <CalendarClock size={15} className="mt-0.5 shrink-0 text-primary-600" aria-hidden="true" />
          <span>
            <span className="block font-semibold text-neutral-700">{t("requests.sentAt")}</span>
            <time dateTime={request.createdAt}>{formatRequestDate(request.createdAt, i18n.language)}</time>
          </span>
        </p>
        <p className="m-0 inline-flex items-start gap-2">
          <CalendarClock size={15} className="mt-0.5 shrink-0 text-primary-600" aria-hidden="true" />
          <span>
            <span className="block font-semibold text-neutral-700">{t("requests.updatedAt")}</span>
            <time dateTime={request.updatedAt}>{formatRequestDate(request.updatedAt, i18n.language)}</time>
          </span>
        </p>
      </div>

      <p className="mb-0 mt-3 rounded-lg border border-accent-200 bg-accent-50/60 px-3 py-2.5 text-xs leading-5 text-neutral-700">
        {t("requests.noChargeNotice")}
      </p>
      {statusMessageKey && (
        <p className="mb-0 mt-3 text-xs font-semibold leading-5 text-primary-700">
          {t(statusMessageKey)}
        </p>
      )}
      {statusKey === "accepted" && hasContactsResponse && (
        <section
          aria-label={t("requests.contactLinksTitle")}
          className="mt-4 rounded-xl border border-primary-100 bg-primary-50/60 p-3"
        >
          <h3 className="m-0 text-sm font-bold text-primary-800">
            {t("requests.contactLinksTitle")}
          </h3>
          {contactLinks.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {contactLinks.map(({ url, platform }, index) => {
                const ContactIcon = getContactIcon(platform);
                return (
                  <div
                    key={`${url}-${index}`}
                    className="inline-flex max-w-full items-center gap-1 rounded-full border border-primary-200 bg-white p-1"
                  >
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 min-w-0 items-center gap-2 rounded-full px-3 text-xs font-bold text-primary-800 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600"
                    >
                      <ContactIcon size={15} aria-hidden="true" />
                      <span className="truncate">
                        {platform || t("requests.contactPlatform")}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() => copyContact(url)}
                      aria-label={t("requests.copyContact", {
                        platform: platform || t("requests.contactPlatform"),
                      })}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-primary-700 hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-primary-600"
                    >
                      {copiedUrl === url ? (
                        <Check size={14} aria-hidden="true" />
                      ) : (
                        <Copy size={14} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mb-0 mt-2 text-xs leading-5 text-neutral-600">
              {t("requests.noContactLinks")}
            </p>
          )}
          {copiedUrl && (
            <p role="status" className="mb-0 mt-2 text-xs font-semibold text-emerald-800">
              {t("requests.contactCopied")}
            </p>
          )}
          {copyError && (
            <p role="alert" className="mb-0 mt-2 text-xs font-semibold text-rose-800">
              {copyError}
            </p>
          )}
        </section>
      )}

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        {direction === "received" && statusKey === "pending" && (
          <>
            <Button type="button" size="sm" disabled={actionPending} onClick={() => onAccept(request)} className="flex-1">
              {t("requests.accept")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={actionPending}
              onClick={() => onReject(request)}
              className="flex-1 border-error text-error hover:bg-error/5"
            >
              <XCircle size={15} aria-hidden="true" />
              {t("requests.reject")}
            </Button>
          </>
        )}
        {canCreateLesson && (
          <Button
            type="button"
            size="sm"
            onClick={() => onCreateLesson(request)}
            className="flex-1"
          >
            <CalendarPlus size={15} aria-hidden="true" />
            {t("requests.createLesson")}
          </Button>
        )}
        {direction === "sent" && statusKey === "pending" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={actionPending}
            onClick={() => onCancel(request)}
            className="flex-1 border-error text-error hover:bg-error/5"
          >
            <XCircle size={15} aria-hidden="true" />
            {t("requests.cancel")}
          </Button>
        )}
        {canViewLessons && (
          <Button
            type="button"
            variant={canCreateLesson ? "outline" : "secondary"}
            size="sm"
            onClick={() => onShowLessons(request)}
            className="flex-1"
          >
            <Link2 size={15} aria-hidden="true" />
            {t("requests.linkedLessons", { count: request.linkedLessons.length })}
          </Button>
        )}
      </div>
    </Card>
  );
}
