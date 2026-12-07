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
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Card from "../../components/ui/Card";
import { translateServerMessage } from "../../utils/translateServerMessage";
import {
  useDashboardCharts,
  useDashboardPendingActions,
  useDashboardRecentActivities,
  useDashboardSummary,
} from "../../hooks/useAdminDashboard";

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

const ACTIVITY_TYPES = {
  UserRegistered: { key: "newUser", icon: UserPlus, tone: "purple" },
  LessonCompleted: { key: "lessonCompleted", icon: CheckCheck, tone: "green" },
  BalancePurchase: { key: "creditPurchased", icon: WalletCards, tone: "gold" },
  DisputeOpened: { key: "newDispute", icon: Scale, tone: "red" },
  SkillRequestCreated: { key: "skillRequest", icon: Languages, tone: "blue" },
  BadgeAwarded: { key: "badgeGranted", icon: Award, tone: "green" },
};

const ACTIONS = [
  { key: "skills", icon: Languages, path: "/admin/skill-requests" },
  { key: "disputes", icon: Scale, path: "/admin/disputes" },
  { key: "warnings", icon: BadgeAlert, path: "/admin/warnings" },
];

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
    reviewNeeded: "تحتاج مراجعة",
    users: "المستخدمون",
    newUsersNote: "+{{count}} جديد",
    lessonsCompleted: "دروس مكتملة",
    connectRequests: "طلبات التواصل",
    openDisputes: "نزاعات مفتوحة",
    pendingSkills: "طلبات مهارات معلّقة",
    totalPayments: "إجمالي المدفوعات",
    purchaseOperations: "عملية شراء",
    userGrowth: "نمو المستخدمين",
    current: "الحالي",
    teachingLearning: "نسبة التدريس مقابل التعلّم",
    sessions: "مستخدم",
    teaching: "مدرّسون فقط",
    learning: "متعلّمون فقط",
    bothRoles: "مدرّسون ومتعلّمون",
    paymentVolume: "حجم المدفوعات",
    monthlyVolume: "حجم المدفوعات حسب الفترة (SYP)",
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
    unknownGovernorate: "محافظة أخرى",
    recentActivity: "آخر النشاطات",
    latestActions: "أحدث العمليات على المنصة",
    activities: {
      newUser: "انضم مستخدم جديد",
      lessonCompleted: "اكتمل درس",
      creditPurchased: "شراء رصيد",
      newDispute: "نزاع جديد",
      skillRequest: "طلب إضافة مهارة",
      badgeGranted: "منح شارة",
    },
    activityReference: "#{{id}}",
    unknownActivity: "نشاط على المنصة",
    adminActions: "بانتظار إجراء الإدارة",
    itemsNeedReview: "عناصر تحتاج إلى متابعة",
    actions: {
      skills: "طلبات إضافة المهارات",
      disputes: "نزاعات مفتوحة",
      warnings: "مستخدمون بكثرة الإنذارات",
    },
    review: "مراجعة",
    pendingSkillsCount: "{{count}} طلب",
    openDisputesCount: "{{count}} نزاع",
    frequentWarningsUsersCount: "{{count}} مستخدم",
    statsError: "تعذّر تحميل بيانات النظرة العامة: {{message}}",
    chartsError: "تعذّر تحميل المخططات: {{message}}",
    pendingActionsError: "تعذّر تحميل العناصر التي تحتاج إلى إجراء: {{message}}",
    activitiesError: "تعذّر تحميل آخر النشاطات: {{message}}",
    statsUnavailable: "تعذر تحميل القيمة من الخادم",
    loading: "جارٍ تحميل الملخص...",
    noChartData: "لا توجد بيانات لهذه الفترة.",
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
    reviewNeeded: "Needs review",
    users: "Users",
    newUsersNote: "+{{count}} new",
    lessonsCompleted: "Lessons completed",
    connectRequests: "Connect requests",
    openDisputes: "Open disputes",
    pendingSkills: "Pending skill requests",
    totalPayments: "Total payments",
    purchaseOperations: "purchases",
    userGrowth: "User growth",
    current: "Current",
    teachingLearning: "Teaching vs. learning",
    sessions: "users",
    teaching: "Teacher only",
    learning: "Learner only",
    bothRoles: "Teachers and learners",
    paymentVolume: "Payment volume",
    monthlyVolume: "Payment volume by period (SYP)",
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
    unknownGovernorate: "Other governorate",
    recentActivity: "Recent activity",
    latestActions: "Latest platform events",
    activities: {
      newUser: "New user joined",
      lessonCompleted: "Lesson completed",
      creditPurchased: "Credit purchased",
      newDispute: "New dispute",
      skillRequest: "Skill request",
      badgeGranted: "Badge awarded",
    },
    activityReference: "#{{id}}",
    unknownActivity: "Platform activity",
    adminActions: "Needs admin action",
    itemsNeedReview: "Items that need follow-up",
    actions: {
      skills: "Skill requests",
      disputes: "Open disputes",
      warnings: "Users with frequent warnings",
    },
    review: "Review",
    pendingSkillsCount: "{{count}} requests",
    openDisputesCount: "{{count}} disputes",
    frequentWarningsUsersCount: "{{count}} users",
    statsError: "Could not load overview data: {{message}}",
    chartsError: "Could not load charts: {{message}}",
    pendingActionsError: "Could not load items requiring action: {{message}}",
    activitiesError: "Could not load recent activity: {{message}}",
    statsUnavailable: "Could not load this value from the server",
    loading: "Loading summary...",
    noChartData: "No data is available for this period.",
    noRecentActivity: "No recent activity.",
    currency: "SYP",
  },
};

function Sparkline({ data, color }) {
  if (!Array.isArray(data) || data.length < 2) return null;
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

function formatPeriod(value, language) {
  const date = new Date(value.length === 7 ? `${value}-01T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(language === "en" ? "en-US" : "ar-SY", {
    month: "short",
    ...(value.length > 7 ? { day: "numeric" } : {}),
  });
}

function formatRelativeTime(value, language) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "—";
  const differenceSeconds = (timestamp - Date.now()) / 1000;
  const absoluteSeconds = Math.abs(differenceSeconds);
  const units = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
    ["second", 1],
  ];
  const [unit, secondsPerUnit] =
    units.find(([, seconds]) => absoluteSeconds >= seconds) || units.at(-1);
  const amount = Math.round(differenceSeconds / secondsPerUnit);
  return new Intl.RelativeTimeFormat(language === "en" ? "en" : "ar-SY", {
    numeric: "auto",
  }).format(amount, unit);
}

const GOVERNORATE_KEYS = {
  damascus: ["damascus", "dimashq", "دمشق"],
  aleppo: ["aleppo", "halab", "حلب"],
  homs: ["homs", "حمص"],
  latakia: ["latakia", "lattakia", "lazkiye", "اللاذقية"],
  hama: ["hama", "حماة", "حماه"],
  tartous: ["tartous", "tartus", "طرطوس"],
};

function getGovernorateName(name, language, t) {
  const normalizedName = String(name || "")
    .toLowerCase()
    .replace(/\s+(governorate|province)$/i, "")
    .trim();
  for (const [key, names] of Object.entries(GOVERNORATE_KEYS)) {
    if (names.includes(normalizedName)) return t(`governorates.${key}`);
  }
  return name || t("unknownGovernorate");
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

function StatCard({ label, value, note, badge, change, changeType = "up", icon: Icon, spark, color, t, language, isUnavailable }) {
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
          {typeof value === "number"
            ? value.toLocaleString(language === "en" ? "en-US" : "ar-SY")
            : value}
        </p>
        {change !== undefined && (
          <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${isPositive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
            {isPositive ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
            {Math.abs(change)}% {t("growth")}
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
  const [period, setPeriod] = useState("30d");
  const summaryQuery = useDashboardSummary(period);
  const chartsQuery = useDashboardCharts(period);
  const pendingActionsQuery = useDashboardPendingActions();
  const activitiesQuery = useDashboardRecentActivities();
  const summary = summaryQuery.data;
  const charts = chartsQuery.data;
  const pendingActions = pendingActionsQuery.data;
  const recentActivities = activitiesQuery.data?.items || [];
  const currentUsers = summary?.users.total ?? 0;
  const userGrowth = (charts?.userGrowth || []).map((item) => ({
    month: formatPeriod(item.period, language),
    users: item.count,
  }));
  const updatedAt = summaryQuery.dataUpdatedAt
    ? new Date(summaryQuery.dataUpdatedAt)
    : null;
  const lastUpdated = updatedAt?.toLocaleTimeString(
    language === "en" ? "en-US" : "ar-SY",
    { hour: "2-digit", minute: "2-digit" },
  );
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(
    now.getMonth() + 1,
  ).padStart(2, "0")}`;
  const payments = (charts?.paymentVolume || []).map((item) => ({
    ...item,
    label: formatPeriod(item.period, language),
    value: Number(item.amount),
    fill: item.period === currentMonth ? COLORS.gold : COLORS.purple,
  }));
  const roles = charts?.userRolesDistribution;
  const sessionTotal = roles
    ? roles.teacherOnly + roles.learnerOnly + roles.both
    : 0;
  const sessionData = roles
    ? [
        { key: "teaching", value: roles.teacherOnly, color: COLORS.purple },
        { key: "learning", value: roles.learnerOnly, color: COLORS.gold },
        { key: "bothRoles", value: roles.both, color: COLORS.purpleLight },
      ].map((item) => ({
        ...item,
        name: t(item.key),
        percent:
          sessionTotal === 0
            ? 0
            : Math.round((item.value / sessionTotal) * 100),
      }))
    : [];
  const governorates = [...(charts?.teachersByGovernorate || [])]
    .sort((left, right) => right.count - left.count)
    .slice(0, 6);
  const maxTeachers = Math.max(0, ...governorates.map((item) => item.count));
  const journey = charts?.lessonJourney;
  const journeyStages = journey
    ? [
        ["connectRequests", journey.connectRequests],
        ["lessonsCreated", journey.lessonsCreated],
        ["lessonsAccepted", journey.lessonsAccepted],
        ["lessonsCompleted", journey.lessonsCompleted],
      ].map(([key, value]) => ({
        key,
        value,
        percent:
          journey.connectRequests === 0
            ? 0
            : Math.round((value / journey.connectRequests) * 100),
      }))
    : [];
  const activityRows = recentActivities.map((item, index) => ({
    item,
    ...(ACTIVITY_TYPES[item.type] || {
      key: null,
      icon: Activity,
      tone: "neutral",
    }),
    id: `${item.type}-${item.referenceId ?? "none"}-${item.createdAt}-${index}`,
  }));
  const stats = [
    {
      label: t("users"),
      value: summary ? summary.users.total : "—",
      note: summary
        ? t("newUsersNote", { count: summary.users.newUsers.toLocaleString() })
        : summaryQuery.isError
          ? t("statsUnavailable")
          : undefined,
      change: summary?.users.growthPercentage ?? undefined,
      changeType:
        (summary?.users.growthPercentage ?? 0) >= 0 ? "up" : "down",
      icon: UsersRound,
      spark: userGrowth.map((item) => item.users),
      color: COLORS.purple,
      isUnavailable: summaryQuery.isError,
    },
    {
      label: t("lessonsCompleted"),
      value: summary?.completedLessons.total ?? "—",
      note: summaryQuery.isError ? t("statsUnavailable") : undefined,
      icon: BookOpenCheck,
      spark: [],
      color: COLORS.green,
      isUnavailable: summaryQuery.isError,
    },
    {
      label: t("connectRequests"),
      value: summary?.connectRequests.total ?? "—",
      note: summaryQuery.isError ? t("statsUnavailable") : undefined,
      icon: MessageCircle,
      spark: [],
      color: COLORS.blue,
      isUnavailable: summaryQuery.isError,
    },
    {
      label: t("openDisputes"),
      value: summary?.openDisputes.total ?? "—",
      note: summaryQuery.isError ? t("statsUnavailable") : undefined,
      icon: Scale,
      spark: [],
      color: COLORS.red,
      isUnavailable: summaryQuery.isError,
    },
    {
      label: t("pendingSkills"),
      value: summary?.pendingSkillRequests.total ?? "—",
      note: summaryQuery.isError ? t("statsUnavailable") : undefined,
      badge: summary ? t("reviewNeeded") : undefined,
      icon: Languages,
      spark: [],
      color: COLORS.purpleLight,
      isUnavailable: summaryQuery.isError,
    },
    {
      label: t("totalPayments"),
      value: summary
        ? `${summary.totalPayments.amount.toLocaleString(language === "en" ? "en-US" : "ar-SY")} ${t("currency")}`
        : "—",
      note: summary
        ? `${summary.totalPayments.count.toLocaleString(language === "en" ? "en-US" : "ar-SY")} ${t("purchaseOperations")}`
        : summaryQuery.isError
          ? t("statsUnavailable")
          : undefined,
      icon: CircleDollarSign,
      spark: payments.map((item) => item.value),
      color: COLORS.gold,
      isUnavailable: summaryQuery.isError,
    },
  ];
  const queryErrors = [
    summaryQuery.isError && {
      key: "statsError",
      error: summaryQuery.error,
    },
    chartsQuery.isError && {
      key: "chartsError",
      error: chartsQuery.error,
    },
    pendingActionsQuery.isError && {
      key: "pendingActionsError",
      error: pendingActionsQuery.error,
    },
    activitiesQuery.isError && {
      key: "activitiesError",
      error: activitiesQuery.error,
    },
  ].filter(Boolean);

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
              {t("updated")} {lastUpdated || "—"}
              <span className="mx-1 h-1 w-1 rounded-full bg-emerald-300" />
              {summaryQuery.isPending
                ? t("loading")
                : summaryQuery.isError
                  ? t("statsUnavailable")
                  : t("live")}
            </p>
          </div>
        </div>
      </section>

      <section aria-label={t("stats")} className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} t={t} language={language} />
        ))}
      </section>

      {queryErrors.length > 0 && (
        <div role="alert" className="space-y-1 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
          {queryErrors.map(({ key, error }) => (
            <p key={key} className="m-0">
              {t(key, {
                message: translateServerMessage(error.message, true),
              })}
            </p>
          ))}
        </div>
      )}

      <section className="grid gap-3 lg:grid-cols-[minmax(0,1.8fr)_minmax(17rem,0.9fr)]">
        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("userGrowth")} subtitle={t(`periodDescriptions.${period}`)} aside={<span className="rounded-full bg-primary-50 px-2.5 py-1 text-[9px] font-bold text-primary-700">{t(`periods.${period}`)}</span>} />
          <div className="h-56 w-full sm:h-64">
            {charts && userGrowth.length === 0 ? (
              <div className="grid h-full place-items-center text-xs text-neutral-400">
                {t("noChartData")}
              </div>
            ) : (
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
            )}
          </div>
          <div className="mt-1 flex justify-end">
            <span className="inline-flex items-center gap-1 rounded-lg bg-primary-700 px-2.5 py-1 text-[10px] font-extrabold text-white">
              {summary
                ? currentUsers.toLocaleString(language === "en" ? "en-US" : "ar-SY")
                : "—"}{" "}
              <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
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
              <span className="text-2xl font-extrabold text-primary-900">{sessionTotal.toLocaleString(language === "en" ? "en-US" : "ar-SY")}</span>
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
                <Tooltip content={<ChartTooltip formatter={(value) => `${Number(value).toLocaleString(language === "en" ? "en-US" : "ar-SY")} ${t("currency")}`} />} />
                <Bar dataKey="value" radius={[5, 5, 0, 0]} maxBarSize={18}>
                  {payments.map((item) => <Cell key={item.period} fill={item.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {payments.length > 0 ? (
            <p className="mb-0 mt-1 text-end text-base font-extrabold text-primary-900">
              {payments.at(-1).value.toLocaleString(language === "en" ? "en-US" : "ar-SY")}{" "}
              <span className="text-[10px] text-neutral-500">{t("currency")}</span>
            </p>
          ) : charts ? (
            <p className="mb-0 mt-1 text-center text-xs text-neutral-400">{t("noChartData")}</p>
          ) : <div className="mt-1 h-6" />}
        </Card>

        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("teachersByGovernorate")} subtitle={t("topSix")} aside={<UsersRound size={16} className="text-primary-600" aria-hidden="true" />} />
          <div className="space-y-3.5 pt-1">
            {governorates.map((item) => (
              <div key={item.governorateId ?? item.governorateName} className="grid grid-cols-[2rem_minmax(0,1fr)_2.3rem] items-center gap-2">
                <span className="text-[9px] font-bold text-neutral-500">{item.count.toLocaleString(language === "en" ? "en-US" : "ar-SY")}</span>
                <div className="h-2 overflow-hidden rounded-full bg-primary-50">
                  <div className="h-full rounded-full bg-primary-500" style={{ width: `${maxTeachers === 0 ? 0 : (item.count / maxTeachers) * 100}%` }} />
                </div>
                <span className="truncate text-[9px] font-semibold text-neutral-600">{getGovernorateName(item.governorateName, language, t)}</span>
              </div>
            ))}
            {charts && governorates.length === 0 && (
              <p className="m-0 text-center text-xs text-neutral-400">{t("noChartData")}</p>
            )}
          </div>
        </Card>

        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("lessonJourney")} subtitle={t("conversion")} aside={<Activity size={16} className="text-primary-600" aria-hidden="true" />} />
          <div className="space-y-2.5 pt-1">
            {journeyStages.map((item, index) => {
              const width = Math.min(100, Math.max(28, item.percent));
              return (
                <div key={item.key} className="flex justify-center">
                  <div className="flex h-8 items-center justify-between gap-2 rounded-lg px-2.5 text-[9px] font-bold text-white" style={{ width: `${width}%`, backgroundColor: index === 0 ? "#7a3daf" : `rgba(113, 56, 168, ${0.88 - index * 0.12})` }}>
                    <span className="truncate">{t(`stages.${item.key}`)}</span>
                    <span className="shrink-0 rounded-full bg-white/15 px-1.5 py-0.5">{item.percent}% · {item.value.toLocaleString(language === "en" ? "en-US" : "ar-SY")}</span>
                  </div>
                </div>
              );
            })}
            {charts && journeyStages.length === 0 && (
              <p className="m-0 text-center text-xs text-neutral-400">{t("noChartData")}</p>
            )}
          </div>
        </Card>
      </section>

      <section className="grid gap-3 lg:grid-cols-[minmax(0,1.8fr)_minmax(17rem,0.9fr)]">
        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("recentActivity")} subtitle={t("latestActions")} aside={<CalendarCheck size={16} className="text-primary-600" aria-hidden="true" />} />
          <ul className="m-0 list-none divide-y divide-neutral-100 p-0">
            {activityRows.map(({ id, item, key, icon: Icon, tone }) => {
              const toneClasses = {
                purple: "bg-primary-50 text-primary-700",
                green: "bg-emerald-50 text-emerald-700",
                gold: "bg-amber-50 text-amber-700",
                red: "bg-rose-50 text-rose-700",
                blue: "bg-sky-50 text-sky-700",
                neutral: "bg-neutral-100 text-neutral-600",
              };
              return (
                <li key={id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${toneClasses[tone]}`}>
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-bold text-primary-900">
                      {key ? t(`activities.${key}`) : t("unknownActivity")}
                    </span>
                    <span className="mt-0.5 block truncate text-[9px] text-neutral-500">
                      {item.referenceId === null || item.referenceId === undefined
                        ? "—"
                        : t("activityReference", { id: item.referenceId })}
                    </span>
                  </span>
                  <time className="shrink-0 text-[9px] text-neutral-400">
                    {formatRelativeTime(item.createdAt, language)}
                  </time>
                </li>
              );
            })}
            {activitiesQuery.data && activityRows.length === 0 && (
              <li className="py-4 text-center text-xs text-neutral-400">
                {t("noRecentActivity")}
              </li>
            )}
          </ul>
        </Card>

        <Card className="min-w-0 border-neutral-100 p-4 shadow-sm sm:p-5">
          <SectionHeading title={t("adminActions")} subtitle={t("itemsNeedReview")} aside={<BadgeAlert size={16} className="text-accent-600" aria-hidden="true" />} />
          <ul className="m-0 list-none space-y-2 p-0">
            {ACTIONS.map(({ key, icon: Icon, path }) => {
              const value = key === "skills"
                ? pendingActions?.pendingSkillRequests
                : key === "disputes"
                  ? pendingActions?.openDisputes
                  : pendingActions?.frequentWarningsUsers;
              const count = value === undefined
                ? "—"
                : value.toLocaleString(language === "en" ? "en-US" : "ar-SY");
              const countLabel = key === "skills"
                ? t("pendingSkillsCount", { count })
                : key === "disputes"
                  ? t("openDisputesCount", { count })
                  : t("frequentWarningsUsersCount", { count });
              return (
                <li key={key} className="flex items-center gap-2.5 rounded-xl bg-primary-50/80 p-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-primary-700 shadow-sm">
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[10px] font-bold text-primary-900">{t(`actions.${key}`)}</span>
                    <span className="mt-0.5 block text-[9px] text-neutral-500">{countLabel}</span>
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

    </main>
  );
}
