import i18n from "../i18n";

const ARABIC_MESSAGES = {
  network:
    "تعذّر الاتصال بالخادم، يرجى التحقق من الإنترنت والمحاولة مجدداً",
  unauthorized:
    "انتهت صلاحية الجلسة أو بيانات الدخول غير صحيحة، يرجى تسجيل الدخول مجدداً",
  forbidden: "ليس لديك صلاحية لتنفيذ هذا الإجراء",
  notFound: "العنصر المطلوب غير موجود",
  insufficientBalance: "رصيدك المتاح غير كافٍ لإتمام هذه العملية",
  duplicate: "هذا الطلب أو العنصر موجود مسبقاً",
  cannotBook: "لا يمكنك إرسال طلب أو حجز درس لنفسك",
  alreadyUpdated: "تم تحديث حالة هذا الموعد مسبقاً",
  validation:
    "يرجى التأكد من إدخال جميع البيانات المطلوبة بشكل صحيح",
  lessonAccepted: "تم قبول الموعد وحجز الرصيد بنجاح",
  completionRecorded: "تم تسجيل تأكيد إنهاء الدرس بنجاح",
  cancelled: "تم إلغاء الموعد بنجاح",
  genericError: "حدث خطأ أثناء تنفيذ العملية، يرجى المحاولة مرة أخرى",
  genericSuccess: "تمت العملية بنجاح",
};

function normalizeMessage(rawMessage) {
  if (Array.isArray(rawMessage)) {
    return rawMessage.map((message) => String(message ?? "")).join(" - ");
  }
  if (rawMessage instanceof Error) return rawMessage.message;
  return String(rawMessage ?? "");
}

export function translateServerMessage(rawMessage, isError = true) {
  const message = normalizeMessage(rawMessage);
  const language = i18n.resolvedLanguage || i18n.language || "ar";
  if (language.toLowerCase().startsWith("en")) return message;

  const normalized = message.toLowerCase();
  if (
    normalized.includes("failed to fetch") ||
    normalized.includes("networkerror") ||
    normalized.includes("network error")
  ) {
    return ARABIC_MESSAGES.network;
  }
  if (
    normalized.includes("unauthorized") ||
    normalized.includes("invalid credentials") ||
    normalized.includes("jwt expired")
  ) {
    return ARABIC_MESSAGES.unauthorized;
  }
  if (
    normalized.includes("forbidden") ||
    normalized.includes("admin access required")
  ) {
    return ARABIC_MESSAGES.forbidden;
  }
  if (normalized.includes("not found")) return ARABIC_MESSAGES.notFound;
  if (normalized.includes("insufficient balance")) {
    return ARABIC_MESSAGES.insufficientBalance;
  }
  if (
    normalized.includes("already exists") ||
    normalized.includes("duplicate")
  ) {
    return ARABIC_MESSAGES.duplicate;
  }
  if (normalized.includes("cannot book") || normalized.includes("self")) {
    return ARABIC_MESSAGES.cannotBook;
  }
  if (
    normalized.includes("already confirmed") ||
    normalized.includes("already completed") ||
    normalized.includes("already cancelled")
  ) {
    return ARABIC_MESSAGES.alreadyUpdated;
  }
  if (
    normalized.includes("validation failed") ||
    normalized.includes("bad request") ||
    normalized.includes("must be") ||
    normalized.includes("should not be empty")
  ) {
    return ARABIC_MESSAGES.validation;
  }

  if (!isError) {
    if (normalized.includes("lesson accepted and balance held successfully")) {
      return ARABIC_MESSAGES.lessonAccepted;
    }
    if (normalized.includes("completion confirmation recorded")) {
      return ARABIC_MESSAGES.completionRecorded;
    }
    if (
      normalized.includes("cancelled") ||
      normalized.includes("rejected")
    ) {
      return ARABIC_MESSAGES.cancelled;
    }
  }

  if (/[a-z]/i.test(message)) {
    return isError
      ? ARABIC_MESSAGES.genericError
      : ARABIC_MESSAGES.genericSuccess;
  }
  return message;
}
