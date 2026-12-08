import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BadgeCheck, Search, SlidersHorizontal, Star } from "lucide-react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Chip from "../../components/ui/Chip";
import Input from "../../components/ui/Input";
import Pagination from "../../components/ui/Pagination";
import SkillCard from "../../components/ui/SkillCard";
import TeacherAvatar from "../../components/ui/TeacherAvatar";
import { getGovernorates, getSkills } from "../../api/discovery.api";
import useDebounce from "../../hooks/useDebounce";
import useSearchTeachers from "../../hooks/useSearchTeachers";
import { getSkillIcon } from "../../utils/skillIcons";
import { translateServerMessage } from "../../utils/translateServerMessage";

const FALLBACK_SKILLS = [
  { id: 1, name: "الإنكليزية" },
  { id: 2, name: "العربية" },
  { id: 3, name: "بايثون" },
  { id: 4, name: "جافاسكريبت" },
  { id: 5, name: "التصميم الغرافيكي" },
  { id: 6, name: "التصوير الفوتوغرافي" },
];

const EXPERIENCE_LEVELS = [
  { value: "1", name: "مبتدئ" },
  { value: "2", name: "متوسط" },
  { value: "3", name: "متقدم" },
  { value: "4", name: "خبير" },
];

const EXPERIENCE_LEVEL_LABELS = {
  1: "مبتدئ",
  2: "متوسط",
  3: "متقدم",
  4: "خبير",
  BEGINNER: "مبتدئ",
  INTERMEDIATE: "متوسط",
  ADVANCED: "متقدم",
  EXPERT: "خبير",
};
const EXPERIENCE_LEVEL_VALUES = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

const PAGE_SIZE = 12;

function formatHourlyRate(rate) {
  if (rate === undefined || rate === null || rate === "") return undefined;
  if (typeof rate === "string" && rate.includes("ل.س")) return rate;
  const numericRate = Number(rate);
  if (!Number.isFinite(numericRate)) return String(rate);
  return `${numericRate.toLocaleString("en-US")} ل.س / ساعة`;
}

function formatExperienceLevel(level) {
  return EXPERIENCE_LEVEL_LABELS[level] || (level ? String(level) : undefined);
}

function formatRating(rating) {
  return rating === null || rating === undefined || Number(rating) === 0
    ? "جديد"
    : Number(rating).toFixed(1);
}

function getSkillResults(teachers, selectedSkillId) {
  return teachers.flatMap((teacher) =>
    (Array.isArray(teacher.skills) ? teacher.skills : [])
      .filter(
        (skill) =>
          !selectedSkillId || String(skill.skillId) === String(selectedSkillId),
      )
      .map((skill) => ({ teacher, skill })),
  );
}

function SearchError({ error }) {
  return (
    <p
      role="alert"
      className="m-0 rounded-xl border border-error/20 bg-white px-4 py-3 text-sm text-error"
    >
      {error?.message
        ? translateServerMessage(error.message, true)
        : "تعذر تحميل نتائج البحث. حاول مجدداً."}
    </p>
  );
}

export default function Explore() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") === "teachers" ? "teachers" : "skills",
  );
  const [searchText, setSearchText] = useState(
    searchParams.get("search") || "",
  );
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [governorateId, setGovernorateId] = useState(
    searchParams.get("governorateId") || "",
  );
  const [experienceLevel, setExperienceLevel] = useState(
    EXPERIENCE_LEVEL_VALUES[searchParams.get("experienceLevel")] ||
      searchParams.get("experienceLevel") ||
      "",
  );
  const [minHourlyRate, setMinHourlyRate] = useState(
    searchParams.get("minHourlyRate") || "",
  );
  const [maxHourlyRate, setMaxHourlyRate] = useState(
    searchParams.get("maxHourlyRate") || "",
  );
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const debouncedSearch = useDebounce(searchText, 400);

  const filters = {
    search: debouncedSearch,
    skillId: selectedSkillId,
    governorateId,
    experienceLevel,
    minHourlyRate,
    maxHourlyRate,
    matchUserSkills: false,
    matchUserGovernorate: false,
    page,
    pageSize: PAGE_SIZE,
  };
  const isWaitingForSearch = searchText !== debouncedSearch;
  const searchQuery = useSearchTeachers(filters, {
    enabled: !isWaitingForSearch,
  });
  const skillsQuery = useQuery({
    queryKey: ["skills"],
    queryFn: ({ signal }) => getSkills(signal),
    staleTime: 5 * 60 * 1000,
  });
  const governoratesQuery = useQuery({
    queryKey: ["governorates"],
    queryFn: ({ signal }) => getGovernorates(signal),
    enabled: filtersOpen,
    staleTime: 5 * 60 * 1000,
  });

  const skills = skillsQuery.isError
    ? FALLBACK_SKILLS
    : (skillsQuery.data ?? []);
  const teachers = Array.isArray(searchQuery.data?.teachers)
    ? searchQuery.data.teachers
    : [];
  const skillResults = getSkillResults(teachers, selectedSkillId);
  const totalPages = Number(searchQuery.data?.pagination?.totalPages) || 0;
  const isEmpty =
    activeTab === "skills" ? skillResults.length === 0 : teachers.length === 0;

  const updateSearch = (event) => {
    setSearchText(event.target.value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearchText("");
    setSelectedSkillId("");
    setGovernorateId("");
    setExperienceLevel("");
    setMinHourlyRate("");
    setMaxHourlyRate("");
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main
      className="min-h-[calc(100dvh-76px)] bg-neutral-50 py-6 sm:py-8"
      dir="rtl"
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <section aria-label="البحث عن المدرّسين والمهارات">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
            }}
            className="flex h-[46px] items-center gap-2 rounded-full border border-neutral-200 bg-white p-1"
          >
            <button
              type="submit"
              aria-label="بحث"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-700 text-white transition hover:bg-primary-800"
            >
              <Search size={16} aria-hidden="true" />
            </button>
            <Input id="explore-search" className="min-w-0 flex-1">
              <Input.Field
                name="search"
                type="search"
                value={searchText}
                onChange={updateSearch}
                placeholder="ابحث بالمهارة، المحافظة، اسم المدرّس"
                unstyled
                className="h-9 w-full border-0 bg-transparent px-2 text-xs text-neutral-700 outline-none placeholder:text-neutral-400 focus:ring-0"
              />
            </Input>
            <Button
              type="button"
              variant="ghostSoft"
              size="icon"
              aria-label="الفلاتر"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
              className="h-9 w-9 shrink-0 rounded-full p-0 text-primary-700"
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
                  onChange={(event) => {
                    setGovernorateId(event.target.value);
                    setPage(1);
                  }}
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
                  onChange={(event) => {
                    setExperienceLevel(event.target.value);
                    setPage(1);
                  }}
                  className="h-10 rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-primary-600"
                >
                  <option value="">كل المستويات</option>
                  {EXPERIENCE_LEVELS.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                أقل سعر للساعة
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={minHourlyRate}
                  onChange={(event) => {
                    setMinHourlyRate(event.target.value);
                    setPage(1);
                  }}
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
                  onChange={(event) => {
                    setMaxHourlyRate(event.target.value);
                    setPage(1);
                  }}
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
                  onClick={resetFilters}
                  className="w-full"
                >
                  إعادة ضبط الفلاتر
                </Button>
              </div>
            </div>
          )}
        </section>

        <div className="flex flex-col items-start gap-3">
          <div className="flex items-center gap-2">
            <Chip
              size="sm"
              active={activeTab === "skills"}
              tone={activeTab === "skills" ? "primary" : "soft"}
              onClick={() => setActiveTab("skills")}
              aria-pressed={activeTab === "skills"}
            >
              المهارات
            </Chip>
            <Chip
              size="sm"
              active={activeTab === "teachers"}
              tone={activeTab === "teachers" ? "primary" : "soft"}
              onClick={() => setActiveTab("teachers")}
              aria-pressed={activeTab === "teachers"}
            >
              المدرّسون
            </Chip>
          </div>

          {activeTab === "skills" && (
            <div className="flex w-full flex-wrap justify-start gap-2">
              <Chip
                size="sm"
                active={!selectedSkillId}
                tone={!selectedSkillId ? "primary" : "soft"}
                onClick={() => {
                  setSelectedSkillId("");
                  setPage(1);
                }}
              >
                جميع المهارات
              </Chip>
              {skills.map((skill) => (
                <Chip
                  key={skill.id}
                  size="sm"
                  active={String(skill.id) === String(selectedSkillId)}
                  tone={
                    String(skill.id) === String(selectedSkillId)
                      ? "primary"
                      : "soft"
                  }
                  onClick={() => {
                    setSelectedSkillId(String(skill.id));
                    setPage(1);
                  }}
                >
                  {skill.name}
                </Chip>
              ))}
              {skillsQuery.isError && (
                <span
                  role="status"
                  className="self-center text-xs text-neutral-500"
                >
                  تعذر تحميل التصنيفات؛ تظهر القائمة الاحتياطية.
                </span>
              )}
            </div>
          )}
        </div>

        <section
          aria-labelledby="explore-results-heading"
          className="space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h1
              id="explore-results-heading"
              className="m-0 text-base font-extrabold text-primary-800"
            >
              {activeTab === "skills"
                ? "مهارات مقترحة لك"
                : "المدرّسون المتاحون"}
            </h1>
            {searchQuery.isFetching && !searchQuery.isLoading && (
              <span role="status" className="text-xs text-neutral-500">
                جار تحديث النتائج...
              </span>
            )}
          </div>

          {isWaitingForSearch ? (
            <p
              role="status"
              className="m-0 rounded-xl bg-white p-5 text-sm text-neutral-600"
            >
              جار تجهيز البحث...
            </p>
          ) : searchQuery.isError ? (
            <SearchError error={searchQuery.error} />
          ) : searchQuery.isLoading ? (
            <p
              role="status"
              className="m-0 rounded-xl bg-white p-5 text-sm text-neutral-600"
            >
              جار تحميل النتائج...
            </p>
          ) : isEmpty ? (
            <p className="m-0 rounded-xl border border-neutral-200 bg-white p-6 text-center text-sm text-neutral-600">
              لا توجد نتائج مطابقة. جرّب تغيير كلمات البحث أو الفلاتر.
            </p>
          ) : activeTab === "skills" ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {skillResults.map(({ teacher, skill }) => (
                <SkillCard
                  key={`${teacher.id}-${skill.skillId}`}
                  duration={skill.duration}
                  hourlyRate={formatHourlyRate(skill.hourlyRate)}
                  title={skill.skillName}
                  icon={getSkillIcon(skill.skillName)}
                  description={teacher.fullName}
                  isVerified={
                    Array.isArray(teacher.badges) && teacher.badges.length > 0
                  }
                  verificationBadgeTitle={teacher.badges?.[0]?.name}
                  rating={formatRating(teacher.averageRating)}
                  governorate={teacher.governorate}
                  experienceLevel={formatExperienceLevel(skill.experienceLevel)}
                  actionLabel="تواصل مع المدرّس"
                  onAction={() =>
                    navigate(
                      `/teachers/${teacher.id}?skillId=${encodeURIComponent(skill.skillId)}`,
                    )
                  }
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {teachers.map((teacher) => (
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
                        <h2 className="m-0 min-w-0 truncate text-base font-bold text-neutral-800">
                          {teacher.fullName}
                        </h2>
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
                  <p className="my-2 min-h-10 text-xs leading-relaxed text-primary-400">
                    {(Array.isArray(teacher.skills) ? teacher.skills : [])
                      .map((skill) => skill.skillName)
                      .join(" · ")}
                  </p>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={() => navigate(`/teachers/${teacher.id}`)}
                    className="h-11 w-full min-w-0 rounded-full px-3 text-sm"
                  >
                    عرض الملف الشخصي
                  </Button>
                </Card>
              ))}
            </div>
          )}

          {!searchQuery.isError && !searchQuery.isLoading && !isEmpty && (
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              disabled={searchQuery.isPlaceholderData}
            />
          )}
        </section>
      </div>
    </main>
  );
}
