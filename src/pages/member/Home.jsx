import {
  CalendarDays,
  BadgeCheck,
  History,
  Presentation,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import SkillCard from "../../components/ui/SkillCard";
import { useAuth } from "../../hooks/useAuth";
import { useProfile } from "../../hooks/useProfile";
import ClockIcon from "../../assets/icons/ClockLanding.png";
import RocketIcon from "../../assets/icons/Roket.svg";
import TeacherAvatar from "../../components/ui/TeacherAvatar";
import Input from "../../components/ui/Input";
import { getSkillIcon } from "../../utils/skillIcons";
import useSearchTeachers from "../../hooks/useSearchTeachers";
import { getGovernorates } from "../../api/discovery.api";
import useDashboardStats from "../../hooks/useDashboardStats";
import { translateServerMessage } from "../../utils/translateServerMessage";

function formatHourlyRate(rate) {
  if (rate === undefined || rate === null || rate === "") return undefined;
  if (typeof rate === "string" && rate.includes("ل.س")) return rate;
  const amount = Number(rate);
  return Number.isFinite(amount)
    ? `${amount.toLocaleString("en-US")} ل.س / ساعة`
    : String(rate);
}

function formatExperienceLevel(level) {
  const levels = {
    1: "مبتدئ",
    2: "متوسط",
    3: "متقدم",
    4: "خبير",
  };
  return levels[level] || (level ? String(level) : undefined);
}

function formatRating(rating) {
  return rating === null || rating === undefined || Number(rating) === 0
    ? "جديد"
    : Number(rating).toFixed(1);
}

function StatItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-center justify-center gap-2.5 sm:gap-4">
      <div className="min-w-0 text-center">
        <p className="m-0 text-[27px] font-extrabold leading-none text-accent-500 sm:text-[38px]">
          {value}
        </p>
        <p className="mb-0 mt-1 text-[10px] font-bold leading-tight text-primary-800 sm:text-sm">
          {label}
        </p>
      </div>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-400 text-white sm:h-12 sm:w-12">
        <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
    </div>
  );
}

export default function Home() {
  const { user: authUser } = useAuth();
  const profileQuery = useProfile();
  const profile = profileQuery.data?.profile;
  const displayName =
    profile?.fullName ||
    authUser?.fullName ||
    authUser?.FullName ||
    "محمد";
  const navigate = useNavigate();
  const dashboardStats = useDashboardStats();
  const stats = dashboardStats.data;
  const [searchText, setSearchText] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [governorateId, setGovernorateId] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [minHourlyRate, setMinHourlyRate] = useState("");
  const [maxHourlyRate, setMaxHourlyRate] = useState("");
  const governoratesQuery = useQuery({
    queryKey: ["governorates"],
    queryFn: ({ signal }) => getGovernorates(signal),
    enabled: filtersOpen,
    staleTime: 5 * 60 * 1000,
  });
  const teacherQuery = useSearchTeachers({ page: 1, pageSize: 8 });
  const suggestedTeachers = Array.isArray(teacherQuery.data?.teachers)
    ? teacherQuery.data.teachers
    : [];
  const suggestedSkills = suggestedTeachers
    .flatMap((teacher) =>
      (Array.isArray(teacher.skills) ? teacher.skills : []).map((skill) => ({
        ...skill,
        teacher,
      })),
    )
    .slice(0, 9);
  const navigateToSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    const filters = {
      search: searchText.trim(),
      governorateId,
      experienceLevel,
      minHourlyRate,
      maxHourlyRate,
    };
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const query = params.toString();
    navigate(`/explore/teachers-and-skills${query ? `?${query}` : ""}`);
  };

  return (
    <main
      className="min-h-[calc(100dvh-76px)] bg-neutral-50 px-4 py-6 sm:px-7 sm:py-8 lg:px-10"
      dir="rtl"
    >
      <div className="mx-auto max-w-[1440px] space-y-6">
        <div className="space-y-3">
          <section className="relative grid min-h-[190px] grid-cols-[76px_minmax(0,1fr)] grid-rows-[1fr_auto_1fr] items-center gap-x-3 gap-y-2 overflow-hidden rounded-[26px] bg-grad-royal px-4 py-5 text-white sm:min-h-[210px] sm:grid-cols-[120px_minmax(0,1fr)_auto_130px] sm:grid-rows-1 sm:gap-x-5 sm:px-8 sm:py-4">
            <img
              src={RocketIcon}
              alt=""
              className="col-start-1 row-start-1 h-[82px] w-[54px] justify-self-center object-contain sm:h-[145px] sm:w-[78px]"
            />
            <div className="col-start-2 row-start-1 min-w-0 sm:col-start-2">
              <h1 className="m-0 text-[22px] font-extrabold leading-tight sm:text-[32px]">
                أهلاً {displayName}
              </h1>
              <p className="mb-0 mt-2 text-[10px] leading-5 text-white/70 sm:mt-3 sm:text-sm">
                استمر في تعليمك وتعلّمك للمهارات واكسب المزيد
              </p>
              <p className="mb-0 mt-1 flex flex-wrap items-baseline gap-2 text-xs font-bold sm:mt-2 sm:text-base">
                <span className="text-[30px] font-extrabold leading-none text-accent-500 sm:text-[40px]">
                  2
                </span>
                يوم متبقي للخطة المجانية
              </p>
            </div>
            <div className="col-span-2 col-start-1 row-start-2 flex flex-wrap justify-center gap-2 sm:col-span-1 sm:col-start-3 sm:row-start-1 sm:flex-nowrap sm:gap-3">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="h-9 min-w-[110px] rounded-xl px-4 text-xs text-primary-800 sm:min-w-[120px]"
              >
                احجز درساً
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 min-w-[110px] rounded-xl border-2 border-white bg-transparent px-4 text-xs text-white hover:bg-white/10 sm:min-w-[120px]"
              >
                علم مهارة
              </Button>
            </div>
            <img
              src={ClockIcon}
              alt=""
              className="col-start-1 row-start-3 h-[58px] w-[58px] justify-self-center object-contain sm:col-start-4 sm:row-start-1 sm:h-[132px] sm:w-[132px]"
            />
          </section>

          <section
            aria-label="إحصائيات حسابك"
            className="grid min-h-[82px] grid-cols-3 items-center rounded-2xl border border-neutral-200 bg-white px-2 py-2 sm:min-h-[90px] sm:px-5"
          >
            <StatItem
              icon={Presentation}
              label="حجوزات قادمة"
              value={stats?.connectionRequestsCount ?? 0}
            />
            <StatItem
              icon={History}
              label="ساعة تعلمتها"
              value={stats?.totalLearningHours ?? 0}
            />
            <StatItem
              icon={CalendarDays}
              label="ساعة علمتها"
              value={stats?.totalTeachingHours ?? 0}
            />
          </section>
          {dashboardStats.isError && (
            <p role="alert" className="m-0 px-2 text-xs text-error">
              تعذر تحميل إحصائيات الحساب:{" "}
              {translateServerMessage(dashboardStats.error.message, true)}
            </p>
          )}

          <section id="home-search-section" className="space-y-3">
            <form
              onSubmit={navigateToSearch}
              className="flex h-[42px] items-center gap-2 rounded-full border border-primary-100 bg-white p-1"
            >
              <button
                type="submit"
                aria-label="بحث"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-700 text-white transition hover:bg-primary-800"
              >
                <Search size={16} aria-hidden="true" />
              </button>

              <Input id="home-search" className="min-w-0 flex-1">
                <Input.Field
                  name="search"
                  type="search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="ابحث بالمهارة، المحافظة، اسم المدرّس"
                  unstyled
                  className="h-8 w-full border-0 bg-transparent px-2 text-xs text-neutral-700 outline-none placeholder:text-neutral-400 focus:ring-0"
                />
              </Input>
              <Button
                type="button"
                variant="ghostSoft"
                size="icon"
                aria-label="الفلاتر"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((open) => !open)}
                className="h-9 w-9 min-w-0 shrink-0 rounded-full p-0 text-primary-700"
              >
                <SlidersHorizontal size={17} aria-hidden="true" />
              </Button>
            </form>
            {filtersOpen && (
              <div className="mt-3 grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
                <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                  المحافظة
                  <select
                    value={governorateId}
                    onChange={(event) => setGovernorateId(event.target.value)}
                    className="h-10 rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-primary-600"
                  >
                    <option value="">كل المحافظات</option>
                    {(governoratesQuery.data || []).map((governorate) => (
                      <option key={governorate.id} value={governorate.id}>
                        {governorate.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                  مستوى الخبرة
                  <select
                    value={experienceLevel}
                    onChange={(event) => setExperienceLevel(event.target.value)}
                    className="h-10 rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-primary-600"
                  >
                    <option value="">كل المستويات</option>
                    <option value="1">مبتدئ</option>
                    <option value="2">متوسط</option>
                    <option value="3">متقدم</option>
                    <option value="4">خبير</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                  أقل سعر للساعة
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={minHourlyRate}
                    onChange={(event) => setMinHourlyRate(event.target.value)}
                    className="h-10 rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-primary-600"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                  أعلى سعر للساعة
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={maxHourlyRate}
                    onChange={(event) => setMaxHourlyRate(event.target.value)}
                    className="h-10 rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-primary-600"
                  />
                </label>
                <div className="flex flex-col justify-end gap-2">
                  {governoratesQuery.isError && (
                    <span role="alert" className="text-xs text-error">
                      {translateServerMessage(
                        governoratesQuery.error.message,
                        true,
                      )}
                    </span>
                  )}
                  {governoratesQuery.isFetching && (
                    <span className="text-xs text-neutral-500">
                      جار تحميل المحافظات...
                    </span>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setGovernorateId("");
                      setExperienceLevel("");
                      setMinHourlyRate("");
                      setMaxHourlyRate("");
                    }}
                    className="w-full"
                  >
                    إعادة ضبط الفلاتر
                  </Button>
                </div>
              </div>
            )}
          </section>
        </div>

        <section id="skills" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="m-0 text-base font-extrabold text-primary-800">
              المهارات المقترحة
            </h2>
            <a
              href="#skills"
              className="text-xs font-bold text-accent-600 transition-colors hover:text-accent-700"
            >
              عرض الكل
            </a>
          </div>
          {teacherQuery.isError ? (
            <p
              role="alert"
              className="m-0 rounded-xl border border-error/20 bg-white p-5 text-sm text-error"
            >
              {translateServerMessage(teacherQuery.error.message, true)}
            </p>
          ) : teacherQuery.isLoading ? (
            <p
              role="status"
              className="m-0 rounded-xl bg-white p-5 text-sm text-neutral-600"
            >
              جار تحميل المهارات...
            </p>
          ) : suggestedSkills.length === 0 ? (
            <p className="m-0 rounded-xl border border-neutral-200 bg-white p-5 text-center text-sm text-neutral-600">
              لا توجد مهارات متاحة حالياً.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {suggestedSkills.map((skill) => (
                <div
                  key={`${skill.teacher.id}-${skill.skillId}`}
                  className="rounded-[14px] bg-white"
                >
                  <SkillCard
                    hourlyRate={formatHourlyRate(skill.hourlyRate)}
                    title={skill.skillName}
                    icon={getSkillIcon(skill.skillName)}
                    description={skill.teacher.fullName}
                    isVerified={
                      Array.isArray(skill.teacher.badges) &&
                      skill.teacher.badges.length > 0
                    }
                    rating={formatRating(skill.teacher.averageRating)}
                    verificationBadgeTitle={skill.teacher.badges?.[0]?.name}
                    governorate={skill.teacher.governorate}
                    experienceLevel={formatExperienceLevel(
                      skill.experienceLevel,
                    )}
                    actionLabel="تواصل مع المدرّس"
                    onAction={() =>
                      navigate(
                        `/teachers/${skill.teacher.id}?skillId=${encodeURIComponent(skill.skillId)}`,
                      )
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        <section id="suggested-teachers" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="m-0 text-base font-extrabold text-primary-800">
              المدرّسون المقترحون
            </h2>
            <Link
              to="/explore/teachers-and-skills?tab=teachers"
              className="text-xs font-bold text-accent-600 transition-colors hover:text-accent-700"
            >
              عرض الكل
            </Link>
          </div>
          {teacherQuery.isError ? (
            <p
              role="alert"
              className="m-0 rounded-xl border border-error/20 bg-white p-5 text-sm text-error"
            >
              {translateServerMessage(teacherQuery.error.message, true)}
            </p>
          ) : teacherQuery.isLoading ? (
            <p
              role="status"
              className="m-0 rounded-xl bg-white p-5 text-sm text-neutral-600"
            >
              جار تحميل المدرّسين...
            </p>
          ) : suggestedTeachers.length === 0 ? (
            <p className="m-0 rounded-xl border border-neutral-200 bg-white p-5 text-center text-sm text-neutral-600">
              لا يوجد مدرّسون متاحون حالياً.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {suggestedTeachers.map((teacher) => (
                <Card
                  key={teacher.id}
                  className="flex min-w-0 flex-col justify-between gap-4 rounded-[14px] bg-white p-5 shadow-none"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <TeacherAvatar
                      src={teacher.profileImage}
                      name={teacher.fullName}
                      className="h-14 w-14 shrink-0 rounded-full object-cover object-top"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <h3 className="m-0 min-w-0 truncate text-base font-bold text-neutral-800">
                          {teacher.fullName}
                        </h3>
                        {Array.isArray(teacher.badges) &&
                          teacher.badges.length > 0 && (
                            <BadgeCheck
                              size={16}
                              className="shrink-0 fill-sky-100 text-sky-600"
                              title={teacher.badges[0].name}
                              aria-label={teacher.badges[0].name}
                            />
                          )}
                      </div>
                      <p className="mb-0 mt-1 truncate text-xs text-neutral-500">
                        {teacher.governorate}
                      </p>
                      <p className="mb-0 mt-1 flex items-center gap-1 whitespace-nowrap text-xs text-primary-700">
                        <Star
                          size={12}
                          className="fill-accent-500 text-accent-500"
                          aria-hidden="true"
                        />
                        {formatRating(teacher.averageRating)}
                      </p>
                    </div>
                  </div>
                  <p className="mb-0 my-2 min-h-10 text-xs leading-relaxed text-primary-400">
                    {(Array.isArray(teacher.skills) ? teacher.skills : [])
                      .map((skill) =>
                        typeof skill === "string" ? skill : skill.skillName,
                      )
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={() => navigate(`/teachers/${teacher.id}`)}
                    className="h-11 min-w-0 w-full rounded-full px-3 text-sm"
                  >
                    عرض الملف الشخصي
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
