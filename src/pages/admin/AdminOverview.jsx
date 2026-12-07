import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Award,
  BadgeAlert,
  BookOpenCheck,
  CalendarCheck,
  CheckCheck,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Languages,
  MessageCircle,
  Scale,
  Sparkles,
  UserPlus,
  UsersRound,
  WalletCards,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getAdminSummary, ADMIN_SUMMARY_QUERY_KEY } from "../../api/adminUsers.api";
import Card from "../../components/ui/Card";
import { translateServerMessage } from "../../utils/translateServerMessage";

const COLORS = {
  purple: "#7138a8",
  purpleLight: "#a77bd0",
  gold: "#f2ad00",
  green: "#1da87a",
  red: "#e35d6a",
  blue: "#4b9bd5",
  grid: "#eee8f5",
  muted: "#8f829b",
};

const PERIOD_KEYS = ["7d", "30d", "12m"];

const OVERVIEW_FALLBACK_DATA = Object.freeze({
  userGrowthFactors: {
    "7d": [0.94, 0.95, 0.96, 0.97, 0.98, 0.99, 1],
    "30d": [0.83, 0.85, 0.87, 0.89, 0.91, 0.93, 0.94, 0.96, 0.98, 1],
    "12m": [0.34, 0.39, 0.46, 0.51, 0.58, 0.64, 0.7, 0.77, 0.83, 0.9, 0.95, 1],
  },
  completedLessons: 3010,
  completedLessonsGrowth: 18,
  completedLessonsSpark: [18, 19, 21, 20, 24, 23, 28, 27, 31, 33, 36, 39],
  connectRequests: 5410,
  connectRequestsGrowth: 12,
  connectRequestsSpark: [27, 29, 28, 34, 33, 37, 39, 42, 44, 49, 51, 56],
  openDisputes: 7,
  disputeWeeklyChange: -2,
  disputeSpark: [8, 6, 9, 8, 11, 10, 9, 8, 8, 9, 7, 7],
  pendingSkillsGrowth: 6,
  pendingSkillsSpark: [4, 5, 6, 4, 7, 6, 8, 7, 6, 8, 9, 8],
  totalPaymentsSyp: 50_900_000,
  paymentGrowth: 11,
  paymentSpark: [28, 34, 31, 38, 42, 45, 50, 48, 57, 61, 68, 75],
  sessionMix: [
    { key: "teaching", value: 1926, percent: 64, color: COLORS.purple },
    { key: "learning", value: 1084, percent: 36, color: COLORS.gold },
  ],
  monthlyPayments: [
    { month: "Jan", value: 2.1 },
    { month: "Feb", value: 2.4 },
    { month: "Mar", value: 2.8 },
    { month: "Apr", value: 3.2 },
    { month: "May", value: 3.8 },
    { month: "Jun", value: 4.4 },
    { month: "Jul", value: 4.1 },
    { month: "Aug", value: 4.7 },
    { month: "Sep", value: 5.2 },
    { month: "Oct", value: 5.8 },
    { month: "Nov", value: 6.1 },
    { month: "Dec", value: 6.4 },
  ],
  periodPayments: {
    "7d": [
      { month: "1", value: 0.12 },
      { month: "2", value: 0.16 },
      { month: "3", value: 0.11 },
      { month: "4", value: 0.2 },
      { month: "5", value: 0.17 },
      { month: "6", value: 0.24 },
      { month: "7", value: 0.27 },
    ],
    "30d": [
      { month: "1", value: 0.42 },
      { month: "2", value: 0.51 },
      { month: "3", value: 0.47 },
      { month: "4", value: 0.58 },
      { month: "5", value: 0.62 },
      { month: "6", value: 0.55 },
      { month: "7", value: 0.71 },
      { month: "8", value: 0.76 },
      { month: "9", value: 0.68 },
      { month: "10", value: 0.83 },
    ],
  },
  teachersByGovernorate: [
    { key: "damascus", count: 142 },
    { key: "aleppo", count: 118 },
    { key: "homs", count: 96 },
    { key: "latakia", count: 74 },
    { key: "hama", count: 61 },
    { key: "tartous", count: 49 },
  ],
  lessonFunnel: [
    { key: "connectRequests", value: 5410, percent: 100 },
    { key: "lessonsCreated", value: 3920, percent: 73 },
    { key: "lessonsAccepted", value: 3280, percent: 61 },
    { key: "lessonsCompleted", value: 3010, percent: 56 },
  ],
  activities: [
    { key: "newUser", detail: "newUserDetail", time: "2m", icon: UserPlus, tone: "purple" },
    { key: "lessonCompleted", detail: "lessonCompletedDetail", time: "14m", icon: CheckCheck, tone: "green" },
    { key: "creditPurchased", detail: "creditPurchasedDetail", time: "28m", icon: WalletCards, tone: "gold" },
    { key: "newDispute", detail: "newDisputeDetail", time: "42m", icon: Scale, tone: "red" },
    { key: "skillRequest", detail: "skillRequestDetail", time: "1h", icon: Languages, tone: "blue" },
    { key: "badgeGranted", detail: "badgeGrantedDetail", time: "3h", icon: Award, tone: "green" },
  ],
  actions: [
    { key: "skills", icon: Languages, path: "/admin/skill-requests", count: "pendingSkillsCount" },
    { key: "disputes", icon: Scale, path: "/admin", count: "openDisputesCount" },
    { key: "warnings", icon: BadgeAlert, path: "/admin/warnings", count: "unconfirmedWarningsCount" },
  ],
  unconfirmedWarnings: 6,
});

const COPY = {
  ar: {
    eyebrow: "مركز قيادة المنصة",
    title: "إدارة المنصة، بوضوح.",
    description: "صورة متكاملة عن نمو المجتمع، سير الدروس، وحركة الرصيد.",
    period: "الفترة",
    periods: { "7d": "7 أيام", "30d": "30 يوماً", "12m": "12 شهراً" },
    periodDescriptions: {
      "7d": "إجمالي الحسابات خلال آخر 7 أيام",
      "30d": "إجمالي الحسابات خلال آخر 30 يوماً",
      "12m": "إجمالي الحسابات خلال آخر 12 شهراً",
    },
    updated: "آخر تحديث",
    live: "بيانات الملخص متصلة",
    stats: "مؤشرات المنصة",
    growth: "نمو",
    weeklyChange: "هذا الأسبوع",
    reviewNeeded: "تحتاج مراجعة",
    users: "المستخدمون",
    lessonsCompleted: "دروس مكتملة",
    connectRequests: "طلبات التواصل",
    openDisputes: "نزاعات مفتوحة",
    pendingSkills: "طلبات مهارات معلّقة",
    totalPayments: "إجمالي المدفوعات",
    purchaseOperations: "عملية شراء",
    userGrowth: "نمو المستخدمين",
    current: "الحالي",
    teachingLearning: "نسبة التدريس مقابل التعلّم",
    sessions: "جلسة",
    teaching: "جلسات التدريس",
    learning: "جلسات التعلّم",
    paymentVolume: "حجم المدفوعات",
    monthlyVolume: "المبالغ بالمليون SYP",
    teachersByGovernorate: "المدرّسون حسب المحافظة",
    topSix: "أعلى 6 محافظات",
    lessonJourney: "رحلة الدرس",
    conversion: "مراحل التحويل",
    stages: {
      connectRequests: "طلبات التواصل",
      lessonsCreated: "مواعيد منشأة",
      lessonsAccepted: "مواعيد مقبولة",
      lessonsCompleted: "دروس مكتملة",
    },
    governorates: {
      damascus: "دمشق",
      aleppo: "حلب",
      homs: "حمص",
      latakia: "اللاذقية",
      hama: "حماة",
      tartous: "طرطوس",
    },
    recentActivity: "آخر النشاطات",
    latestActions: "أحدث العمليات على المنصة",
    activities: {
      newUser: "انضم مستخدم جديد",
      newUserDetail: "اكتمل إنشاء حساب جديد",
      lessonCompleted: "اكتمل درس",
      lessonCompletedDetail: "تم تأكيد انتهاء الدرس من الطرفين",
      creditPurchased: "شراء رصيد",
      creditPurchasedDetail: "أضيف رصيد جديد إلى محفظة مستخدم",
      newDispute: "نزاع جديد",
      newDisputeDetail: "نزاع بانتظار مراجعة الإدارة",
      skillRequest: "طلب إضافة مهارة",
      skillRequestDetail: "طلب مهارة جديد بانتظار المراجعة",
      badgeGranted: "منح شارة",
      badgeGrantedDetail: "مُنحت شارة إنجاز لمستخدم",
    },
    minutesAgo: "منذ {{time}}",
    hoursAgo: "منذ {{time}}",
    adminActions: "بانتظار إجراء الإدارة",
    itemsNeedReview: "عناصر تحتاج إلى متابعة",
    actions: {
      skills: "طلبات إضافة المهارات",
      disputes: "نزاعات مفتوحة",
      warnings: "إنذارات بانتظار التأكيد",
    },
    review: "مراجعة",
    pendingSkillsCount: "{{count}} طلب",
    openDisputesCount: "{{count}} نزاع",
    unconfirmedWarningsCount: "{{count}} إنذار",
    warningsTotal: "إجمالي الإنذارات الصادرة: {{count}}",
    mockNote: "بعض المخططات والأرقام تعرض بيانات تجريبية لحين ربطها بواجهات الخادم.",
    statsError: "تعذّر تحميل ملخص الإدارة: {{message}}",
    statsUnavailable: "تعذر تحميل القيمة من الخادم",
    loading: "جارٍ تحميل الملخص...",
    noRecentActivity: "لا توجد نشاطات حديثة.",
    currency: "SYP",
  },
  en: {
    eyebrow: "Platform command center",
    title: "Your platform, at a glance.",
    description: "A clear view of community growth, lesson progress, and wallet activity.",
    period: "Period",
    periods: { "7d": "7 days", "30d": "30 days", "12m": "12 months" },
    periodDescriptions: {
      "7d": "Accounts created over the last 7 days",
      "30d": "Accounts created over the last 30 days",
      "12m": "Accounts created over the last 12 months",
    },
    updated: "Last updated",
    live: "Summary connected",
    stats: "Platform indicators",
    growth: "growth",
    weeklyChange: "this week",
    reviewNeeded: "Needs review",
    users: "Users",
    lessonsCompleted: "Lessons completed",
    connectRequests: "Connect requests",
    openDisputes: "Open disputes",
    pendingSkills: "Pending skill requests",
    totalPayments: "Total payments",
    purchaseOperations: "purchases",
    userGrowth: "User growth",
    current: "Current",
    teachingLearning: "Teaching vs. learning",
    sessions: "sessions",
    teaching: "Teaching sessions",
    learning: "Learning sessions",
    paymentVolume: "Payment volume",
    monthlyVolume: "Amounts in million SYP",
    teachersByGovernorate: "Teachers by governorate",
    topSix: "Top 6 governorates",
    lessonJourney: "Lesson journey",
    conversion: "Conversion stages",
    stages: {
      connectRequests: "Connect requests",
      lessonsCreated: "Lessons created",
      lessonsAccepted: "Lessons accepted",
      lessonsCompleted: "Lessons completed",
    },
    governorates: {
      damascus: "Damascus",
      aleppo: "Aleppo",
      homs: "Homs",
      latakia: "Latakia",
      hama: "Hama",
      tartous: "Tartous",
    },
    recentActivity: "Recent activity",
    latestActions: "Latest platform events",
    activities: {
      newUser: "New user joined",
      newUserDetail: "A new account was created",
      lessonCompleted: "Lesson completed",
      lessonCompletedDetail: "Both participants confirmed completion",
      creditPurchased: "Credit purchased",
      creditPurchasedDetail: "Wallet credit was added for a user",
      newDispute: "New dispute",
      newDisputeDetail: "A dispute is waiting for admin review",
      skillRequest: "Skill request",
      skillRequestDetail: "A new skill is waiting for review",
      badgeGranted: "Badge awarded",
      badgeGrantedDetail: "An achievement badge was awarded",
    },
    minutesAgo: "{{time}} ago",
    hoursAgo: "{{time}} ago",
    adminActions: "Needs admin action",
    itemsNeedReview: "Items that need follow-up",
    actions: {
      skills: "Skill requests",
      disputes: "Open disputes",
      warnings: "Unconfirmed warnings",
    },
    review: "Review",
    pendingSkillsCount: "{{count}} requests",
    openDisputesCount: "{{count}} disputes",
    unconfirmedWarningsCount: "{{count}} warnings",
    warningsTotal: "Total warnings issued: {{count}}",
    mockNote: "Some charts and values are sample data until connected to backend endpoints.",
    statsError: "Could not load the admin summary: {{message}}",
    statsUnavailable: "Could not load this value from the server",
    loading: "Loading summary...",
    noRecentActivity: "No recent activity.",
    currency: "SYP",
  },
};

function Sparkline({ data, color }) {
  return (
    <div aria-hidden="true" className="h-8 w-20 shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data.map((value, index) => ({ index, value }))}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.7}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function SectionHeading({ title, subtitle, aside }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h2 className="m-0 text-sm font-extrabold text-primary-900">{title}</h2>
        {subtitle && <p className="mb-0 mt-1 text-[10px] text-neutral-500">{subtitle}</p>}
      </div>
      {aside}
    </div>
  );
}

function StatCard({ label, value, note, badge, change, changeType = "up", icon: Icon, spark, color, t, isUnavailable }) {
  const isPositive = changeType !== "down";
  return (
    <Card className="min-w-0 border-neutral-100 p-3.5 shadow-sm sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <Sparkline data={spark} color={color} />
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `${color}16`, color }}>
          <Icon size={16} aria-hidden="true" />
        </span>
      </div>
      <p className="mb-1 mt-2 text-[11px] font-bold text-neutral-500">{label}</p>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <p className="m-0 text-xl font-extrabold tracking-tight text-primary-900 sm:text-2xl">
          {typeof value === "number" ? value.toLocaleString() : value}
        </p>
        {change !== undefined && (
          <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${isPositive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
            {isPositive ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
            {Math.abs(change)}% {isPositive ? t("growth") : t("weeklyChange")}
          </span>
        )}
      </div>
      {badge && (
        <span className="mt-1 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700">
          {badge}
        </span>
      )}
      {note && (
        <p className={`mb-0 mt-1 text-[9px] font-semibold ${isUnavailable ? "text-rose-600" : "text-neutral-500"}`}>
          {note}
        </p>
      )}
    </Card>
  );
}

function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-neutral-100 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 mt-0 font-bold text-primary-900">{label}</p>
      <p className="m-0 font-semibold text-primary-700">
        {formatter ? formatter(payload[0].value) : Number(payload[0].value).toLocaleString()}
      </p>
    </div>
  );
}

export default function AdminOverview() {
  const { i18n } = useTranslation();
  const language = (i18n.resolvedLanguage || i18n.language || "ar").startsWith("en") ? "en" : "ar";
  const t = (key, options) => {
    const value = key.split(".").reduce((object, part) => object?.[part], COPY[language]);
    if (typeof value !== "string") return key;
    return value.replace(/\{\{(\w+)\}\}/g, (_, name) => String(options?.[name] ?? `{{${name}}}`));
  };
  const [period, setPeriod] = useState("12m");
  const summaryQuery = useQuery({
    queryKey: ADMIN_SUMMARY_QUERY_KEY,
    queryFn: async ({ signal }) => {
      const summary = await getAdminSummary(signal);
      const fields = [
        "usersCount",
        "purchaseOperationsCount",
        "pendingSkillRequestsCount",
        "warningsCount",
      ];
      if (
        !summary ||
        fields.some(
          (field) =>
            !Number.isFinite(Number(summary[field])) || Number(summary[field]) < 0,
        )
      ) {
        throw new Error("The admin summary response is invalid.");
      }
      return summary;
    },
  });
  const summary = summaryQuery.data;
  const fallback = OVERVIEW_FALLBACK_DATA;
  const currentUsers = summary?.usersCount ?? 0;
  const currentDate = new Date();
  const userGrowth = fallback.userGrowthFactors[period].map((factor, index, values) => {
    const offset = values.length - index - 1;
    const pointDate = period === "12m"
      ? new Date(currentDate.getFullYear(), currentDate.getMonth() - offset, 1)
      : new Date(
          currentDate.getFullYear(),
          currentDate.getMonth(),
          currentDate.getDate() - offset * (period === "30d" ? 3 : 1),
        );
    return {
      month: pointDate.toLocaleDateString(
        language === "en" ? "en-US" : "ar-SY",
        period === "12m" ? { month: "short" } : { month: "numeric", day: "numeric" },
      ),
      users: Math.round(currentUsers * factor),
    };
  });
  const updatedAt = summaryQuery.dataUpdatedAt
    ? new Date(summaryQuery.dataUpdatedAt)
    : currentDate;
  const lastUpdated = updatedAt.toLocaleTimeString(language === "en" ? "en-US" : "ar-SY", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const paymentData = period === "12m"
    ? fallback.monthlyPayments
    : fallback.periodPayments[period];
  const payments = paymentData.map((item, index, values) => ({
    ...item,
    label: period === "12m"
      ? new Date(currentDate.getFullYear(), currentDate.getMonth() - (11 - index), 1).toLocaleDateString(
          language === "en" ? "en-US" : "ar-SY",
          { month: "short" },
        )
      : item.month,
    fill: index === values.length - 1 ? COLORS.gold : COLORS.purple,
  }));
  const pendingSkills = summary?.pendingSkillRequestsCount ?? 0;
  const stats = [
    {
      label: t("users"),
      value: currentUsers,
      note: summaryQuery.isError ? t("statsUnavailable") : undefined,
      change: 11,
      icon: UsersRound,
      spark: userGrowth.map((item) => item.users),
      color: COLORS.purple,
      isUnavailable: summaryQuery.isError,
    },
    {
      label: t("lessonsCompleted"),
      value: fallback.completedLessons,
      change: fallback.completedLessonsGrowth,
      icon: BookOpenCheck,
      spark: fallback.completedLessonsSpark,
      color: COLORS.green,
    },
    {
      label: t("connectRequests"),
      value: fallback.connectRequests,
      change: fallback.connectRequestsGrowth,
      icon: MessageCircle,
      spark: fallback.connectRequestsSpark,
      color: COLORS.blue,
    },
    {
      label: t("openDisputes"),
      value: fallback.openDisputes,
      change: fallback.disputeWeeklyChange,
      changeType: "down",
      icon: Scale,
      spark: fallback.disputeSpark,
      color: COLORS.red,
    },
    {
      label: t("pendingSkills"),
      value: pendingSkills,
      note: summaryQuery.isError ? t("statsUnavailable") : undefined,
      badge: summaryQuery.isError ? undefined : t("reviewNeeded"),
      icon: Languages,
      spark: fallback.pendingSkillsSpark,
      color: COLORS.purpleLight,
      isUnavailable: summaryQuery.isError,
    },
    {
      label: t("totalPayments"),
      value: fallback.totalPaymentsSyp.toLocaleString(),
      note: `${(summary?.purchaseOperationsCount ?? 0).toLocaleString()} ${t("purchaseOperations")} · ${t("currency")}`,
      change: fallback.paymentGrowth,
      icon: CircleDollarSign,
      spark: fallback.paymentSpark,
      color: COLORS.gold,
    },
  ];
  const sessionTotal = fallback.sessionMix.reduce((sum, item) => sum + item.value, 0);
  const sessionData = fallback.sessionMix.map((item) => ({
    ...item,
    name: t(item.key),
  }));
  const maxTeachers = Math.max(...fallback.teachersByGovernorate.map((item) => item.count));

  return (
    <main
      dir={i18n.dir()}
      className="mx-auto w-full max-w-[1500px] space-y-4 px-3 py-5 sm:space-y-5 sm:px-5 sm:py-7 lg:px-7"
    >
      <section className="relative isolate overflow-hidden rounded-[1.4rem] bg-grad-royal px-5 py-5 text-white shadow-[0_18px_50px_-28px_rgba(51,21,81,0.8)] sm:px-7 sm:py-6">
        <div aria-hidden="true" className="pointer-events-none absolute -end-24 -top-32 -z-10 h-80 w-80 rounded-full border-[34px] border-white/[0.07]" />
        <div aria-hidden="true" className="pointer-events-none absolute -start-20 -bottom-36 -z-10 h-64 w-64 rounded-full border-[30px] border-white/[0.06]" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-accent-300">
              <Sparkles size={13} aria-hidden="true" />
              {t("eyebrow")}
            </p>
            <h1 className="m-0 text-2xl font-extrabold sm:text-3xl">{t("title")}</h1>
            <p className="mb-0 mt-2 text-xs leading-6 text-white/75 sm:text-sm">{t("description")}</p>
          </div>
          <div className="flex flex-col gap-2 lg:items-end">
            <div className="inline-flex w-fit rounded-xl border border-white/15 bg-white/10 p-1" role="group" aria-label={t("period")}>
              {PERIOD_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={period === key}
                  onClick={() => setPeriod(key)}
                  className={`rounded-lg px-3 py-2 text-[10px] font-extrabold transition focus-visible:outline-2 focus-visible:outline-white sm:text-xs ${period === key ? "bg-white text-primary-800 shadow-sm" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
                >
                  {t(`periods.${key}`)}
                </button>
              ))}
            </div>
            <p className="m-0 inline-flex items-center gap-1.5 text-[10px] text-white/70">
              <Clock3 size={12} aria-hidden="true" />
              {t("updated")} {lastUpdated}
              <span className="mx-1 h-1 w-1 rounded-full bg-emerald-300" />
              {summaryQuery.isPending ? t("loading") : summaryQuery.isError ? t("statsUnavailable") : t("live")}
            </p>
          </div>
        </div>
      </section>

      <section aria-label={t("stats")} className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} t={t} />
        ))}
      </section>

      {summaryQuery.isError && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
          {t("statsError", { message: translateServerMessage(summaryQuery.error.message, true) })}
        </div>
      )}

      <section className="grid gap-3 lg:grid-cols-[minmax(0,1.8fr)_minmax(17rem,0.9fr)]">
        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("userGrowth")} subtitle={t(`periodDescriptions.${period}`)} aside={<span className="rounded-full bg-primary-50 px-2.5 py-1 text-[9px] font-bold text-primary-700">{t(`periods.${period}`)}</span>} />
          <div className="h-56 w-full sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={userGrowth} margin={{ top: 16, right: 6, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="userGrowthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.purple} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={COLORS.purple} stopOpacity={0.015} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={COLORS.grid} vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: COLORS.muted, fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: COLORS.muted, fontSize: 9 }} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="users" stroke={COLORS.purple} strokeWidth={2.5} fill="url(#userGrowthFill)" activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2, fill: COLORS.gold }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex justify-end">
            <span className="inline-flex items-center gap-1 rounded-lg bg-primary-700 px-2.5 py-1 text-[10px] font-extrabold text-white">
              {currentUsers.toLocaleString()} <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
            </span>
          </div>
        </Card>

        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("teachingLearning")} subtitle={t("sessions")} />
          <div className="relative mx-auto h-52 max-w-[18rem]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sessionData} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={3} stroke="#fff" strokeWidth={2}>
                  {sessionData.map((item) => <Cell key={item.key} fill={item.color} />)}
                </Pie>
                <Tooltip formatter={(_value, name, item) => [`${item.payload.percent}%`, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-primary-900">{sessionTotal.toLocaleString()}</span>
              <span className="mt-0.5 text-[10px] text-neutral-500">{t("sessions")}</span>
            </div>
          </div>
          <div className="mt-1 grid gap-2">
            {sessionData.map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-3 text-[10px]">
                <span className="inline-flex items-center gap-2 text-neutral-600">
                  <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-extrabold text-primary-900">{item.percent}%</span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-3 xl:grid-cols-3">
        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("paymentVolume")} subtitle={t("monthlyVolume")} aside={<CreditCard size={16} className="text-accent-600" aria-hidden="true" />} />
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={payments} margin={{ top: 4, right: 0, left: -24, bottom: 0 }}>
                <CartesianGrid stroke={COLORS.grid} vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: COLORS.muted, fontSize: 9 }} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip formatter={(value) => `${value}M ${t("currency")}`} />} />
                <Bar dataKey="value" radius={[5, 5, 0, 0]} maxBarSize={18}>
                  {payments.map((item) => <Cell key={item.month} fill={item.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mb-0 mt-1 text-end text-base font-extrabold text-primary-900">
            {payments.at(-1).value.toFixed(1)}M <span className="text-[10px] text-neutral-500">{t("currency")}</span>
          </p>
        </Card>

        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("teachersByGovernorate")} subtitle={t("topSix")} aside={<UsersRound size={16} className="text-primary-600" aria-hidden="true" />} />
          <div className="space-y-3.5 pt-1">
            {fallback.teachersByGovernorate.map((item) => (
              <div key={item.key} className="grid grid-cols-[2rem_minmax(0,1fr)_2.3rem] items-center gap-2">
                <span className="text-[9px] font-bold text-neutral-500">{item.count}</span>
                <div className="h-2 overflow-hidden rounded-full bg-primary-50">
                  <div className="h-full rounded-full bg-primary-500" style={{ width: `${(item.count / maxTeachers) * 100}%` }} />
                </div>
                <span className="truncate text-[9px] font-semibold text-neutral-600">{t(`governorates.${item.key}`)}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("lessonJourney")} subtitle={t("conversion")} aside={<Activity size={16} className="text-primary-600" aria-hidden="true" />} />
          <div className="space-y-2.5 pt-1">
            {fallback.lessonFunnel.map((item, index) => {
              const widths = [100, 82, 68, 56];
              return (
                <div key={item.key} className="flex justify-center">
                  <div className="flex h-8 items-center justify-between gap-2 rounded-lg px-2.5 text-[9px] font-bold text-white" style={{ width: `${widths[index]}%`, backgroundColor: index === 0 ? "#7a3daf" : `rgba(113, 56, 168, ${0.88 - index * 0.12})` }}>
                    <span className="truncate">{t(`stages.${item.key}`)}</span>
                    <span className="shrink-0 rounded-full bg-white/15 px-1.5 py-0.5">{item.percent}% · {item.value.toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </section>

      <section className="grid gap-3 lg:grid-cols-[minmax(0,1.8fr)_minmax(17rem,0.9fr)]">
        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("recentActivity")} subtitle={t("latestActions")} aside={<CalendarCheck size={16} className="text-primary-600" aria-hidden="true" />} />
          <ul className="m-0 list-none divide-y divide-neutral-100 p-0">
            {fallback.activities.map(({ key, detail, time, icon: Icon, tone }) => {
              const toneClasses = {
                purple: "bg-primary-50 text-primary-700",
                green: "bg-emerald-50 text-emerald-700",
                gold: "bg-amber-50 text-amber-700",
                red: "bg-rose-50 text-rose-700",
                blue: "bg-sky-50 text-sky-700",
              };
              return (
                <li key={key} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${toneClasses[tone]}`}>
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-bold text-primary-900">{t(`activities.${key}`)}</span>
                    <span className="mt-0.5 block truncate text-[9px] text-neutral-500">{t(`activities.${detail}`)}</span>
                  </span>
                  <time className="shrink-0 text-[9px] text-neutral-400">
                    {time.endsWith("h") ? t("hoursAgo", { time: time.slice(0, -1) }) : t("minutesAgo", { time: time.slice(0, -1) })}
                  </time>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("adminActions")} subtitle={t("itemsNeedReview")} aside={<BadgeAlert size={16} className="text-accent-600" aria-hidden="true" />} />
          <ul className="m-0 list-none space-y-2 p-0">
            {fallback.actions.map(({ key, icon: Icon, path }) => {
              const value = key === "skills"
                ? (summary?.pendingSkillRequestsCount ?? 0)
                : key === "disputes"
                  ? fallback.openDisputes
                  : fallback.unconfirmedWarnings;
              const countLabel = key === "skills"
                ? t("pendingSkillsCount", { count: value })
                : key === "disputes"
                  ? t("openDisputesCount", { count: value })
                  : t("unconfirmedWarningsCount", { count: value });
              const warningTotal = key === "warnings" && summary
                ? t("warningsTotal", { count: summary.warningsCount.toLocaleString() })
                : "";
              return (
                <li key={key} className="flex items-center gap-2.5 rounded-xl bg-primary-50/80 p-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-primary-700 shadow-sm">
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[10px] font-bold text-primary-900">{t(`actions.${key}`)}</span>
                    <span className="mt-0.5 block text-[9px] text-neutral-500">{countLabel}</span>
                    {warningTotal && <span className="mt-0.5 block text-[8px] text-neutral-400">{warningTotal}</span>}
                  </span>
                  <Link to={path} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary-700 px-2 py-1.5 text-[9px] font-extrabold text-white transition hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-primary-600">
                    {t("review")}
                    <ArrowUpRight size={11} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      </section>

      <p className="m-0 px-1 text-center text-[9px] leading-5 text-neutral-400">
        <CircleDollarSign size={11} className="me-1 inline-block align-[-2px]" aria-hidden="true" />
        {t("mockNote")}
      </p>
    </main>
  );
}
