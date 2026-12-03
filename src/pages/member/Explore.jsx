import { useState } from "react";
import { Search, SlidersHorizontal, Star } from "lucide-react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Chip from "../../components/ui/Chip";
import Input from "../../components/ui/Input";
import SkillCard from "../../components/ui/SkillCard";
import TeacherPhoto from "../../assets/personLanding.png";
import { getSkillIcon } from "../../utils/skillIcons";

const MOCK_SKILLS = [
  {
    id: 1,
    skillName: "تصميم واجهات موبايل",
    teacherName: "عمر عبد الرحمن",
    isVerified: true,
    rating: "4.8",
    hourlyRate: "20,000 ل.س / ساعة",
    governorate: "حمص",
    experienceLevel: "متقدم",
    duration: "4 ساعات",
  },
  {
    id: 2,
    skillName: "تصميم تجربة مستخدم",
    teacherName: "عمر عبد الرحمن",
    isVerified: true,
    rating: "4.8",
    hourlyRate: "20,000 ل.س / ساعة",
    governorate: "حمص",
    experienceLevel: "خبير",
    duration: "4 ساعات",
  },
  {
    id: 3,
    skillName: "تصميم داخلي",
    teacherName: "عمر عبد الرحمن",
    isVerified: true,
    rating: "4.7",
    hourlyRate: "18,000 ل.س / ساعة",
    governorate: "حمص",
    experienceLevel: "متقدم",
    duration: "4 ساعات",
  },
  {
    id: 4,
    skillName: "تصميم هوية بصرية",
    teacherName: "عمر عبد الرحمن",
    isVerified: false,
    rating: "4.6",
    hourlyRate: "15,000 ل.س / ساعة",
    governorate: "دمشق",
    experienceLevel: "متوسط",
    duration: "4 ساعات",
  },
  {
    id: 5,
    skillName: "موشن غرافيك",
    teacherName: "عمر عبد الرحمن",
    isVerified: true,
    rating: "4.8",
    hourlyRate: "20,000 ل.س / ساعة",
    governorate: "حلب",
    experienceLevel: "متقدم",
    duration: "4 ساعات",
  },
  {
    id: 6,
    skillName: "أساسيات التصميم",
    teacherName: "عمر عبد الرحمن",
    isVerified: true,
    rating: "4.8",
    hourlyRate: "19,000 ل.س / ساعة",
    governorate: "دمشق",
    experienceLevel: "متوسط",
    duration: "4 ساعات",
  },
  {
    id: 7,
    skillName: "أساسيات فوتوشوب",
    teacherName: "عمر عبد الرحمن",
    isVerified: true,
    rating: "4.7",
    hourlyRate: "16,000 ل.س / ساعة",
    governorate: "حمص",
    experienceLevel: "متوسط",
    duration: "4 ساعات",
  },
  {
    id: 8,
    skillName: "الجداول الإلكترونية",
    teacherName: "عمر عبد الرحمن",
    isVerified: false,
    rating: "4.5",
    hourlyRate: "12,000 ل.س / ساعة",
    governorate: "اللاذقية",
    experienceLevel: "مبتدئ",
    duration: "4 ساعات",
  },
  {
    id: 9,
    skillName: "التصوير الفوتوغرافي",
    teacherName: "عمر عبد الرحمن",
    isVerified: false,
    rating: "4.6",
    hourlyRate: "14,000 ل.س / ساعة",
    governorate: "طرطوس",
    experienceLevel: "متوسط",
    duration: "4 ساعات",
  },
  {
    id: 10,
    skillName: "التسويق الرقمي",
    teacherName: "عمر عبد الرحمن",
    isVerified: true,
    rating: "4.9",
    hourlyRate: "22,000 ل.س / ساعة",
    governorate: "حلب",
    experienceLevel: "خبير",
    duration: "4 ساعات",
  },
  {
    id: 11,
    skillName: "المونتاج",
    teacherName: "عمر عبد الرحمن",
    isVerified: false,
    rating: "4.5",
    hourlyRate: "13,000 ل.س / ساعة",
    governorate: "حمص",
    experienceLevel: "مبتدئ",
    duration: "4 ساعات",
  },
  {
    id: 12,
    skillName: "الرسم الرقمي",
    teacherName: "عمر عبد الرحمن",
    isVerified: true,
    rating: "4.9",
    hourlyRate: "21,000 ل.س / ساعة",
    governorate: "حماة",
    experienceLevel: "خبير",
    duration: "4 ساعات",
  },
];

const MOCK_TEACHERS = [
  {
    id: 1,
    name: "عمر عبد الرحمن",
    location: "مدينة حمص",
    rating: "4.5",
    reviews: 450,
    skills: ["موشن غرافيك", "غرافيك ديزاين", "المونتاج", "التعليق الصوتي"],
  },
  {
    id: 2,
    name: "لينا القاضي",
    location: "مدينة حمص",
    rating: "4.8",
    reviews: 320,
    skills: ["تصميم الواجهات", "تصميم داخلي", "الرسم الرقمي"],
  },
  {
    id: 3,
    name: "عمر كمال",
    location: "مدينة دمشق",
    rating: "4.7",
    reviews: 280,
    skills: ["التسويق الرقمي", "إدارة المحتوى", "التصميم الغرافيكي"],
  },
  {
    id: 4,
    name: "علي معطي",
    location: "مدينة حلب",
    rating: "4.6",
    reviews: 190,
    skills: ["المونتاج", "التصوير الفوتوغرافي", "موشن غرافيك"],
  },
  {
    id: 5,
    name: "عايد سالم",
    location: "مدينة اللاذقية",
    rating: "4.9",
    reviews: 510,
    skills: ["الجداول الإلكترونية", "إدارة الأعمال", "إكسل"],
  },
  {
    id: 6,
    name: "جميل أحمد",
    location: "مدينة حمص",
    rating: "4.5",
    reviews: 450,
    skills: ["التعليق الصوتي", "فن الإلقاء", "المحادثة"],
  },
];

const SKILL_FILTERS = [
  "جميع المهارات",
  "موشن غرافيك",
  "التصميم الغرافيكي",
  "تصميم الواجهات",
  "التعليق الصوتي",
  "المحادثة",
  "فن الإلقاء",
];

const staticAction = () => {};

export default function Explore() {
  const [activeTab, setActiveTab] = useState("skills");

  return (
    <main
      className="min-h-[calc(100dvh-76px)] bg-neutral-50 px-4 py-6 sm:px-7 sm:py-8 lg:px-10"
      dir="rtl"
    >
      <div className="mx-auto max-w-[1440px] space-y-6">
        <section aria-label="البحث عن المدرّسين والمهارات">
          <div className="flex h-[46px] items-center gap-2 rounded-full border border-neutral-200 bg-white p-1">
            <button
              type="button"
              aria-label="بحث"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-700 text-white transition hover:bg-primary-800"
            >
              <Search size={16} aria-hidden="true" />
            </button>
            <Input id="explore-search" className="min-w-0 flex-1">
              <Input.Field
                name="search"
                type="search"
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
              className="h-9 w-9 shrink-0 rounded-full p-0 text-primary-700"
            >
              <SlidersHorizontal size={17} aria-hidden="true" />
            </Button>
          </div>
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
              {SKILL_FILTERS.map((filter, index) => (
                <Chip
                  key={filter}
                  size="sm"
                  active={index === 0}
                  tone={index === 0 ? "primary" : "soft"}
                  className={
                    index === 0
                      ? ""
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                  }
                >
                  {filter}
                </Chip>
              ))}
            </div>
          )}
        </div>

        <section
          aria-labelledby="explore-results-heading"
          className="space-y-4"
        >
          <h1
            id="explore-results-heading"
            className="m-0 text-base font-extrabold text-primary-800"
          >
            {activeTab === "skills" ? "مهارات مقترحة لك" : "المدرّسون المتاحون"}
          </h1>

          {activeTab === "skills" ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {MOCK_SKILLS.map((skill) => (
                <SkillCard
                  key={skill.id}
                  duration={skill.duration}
                  hourlyRate={skill.hourlyRate}
                  title={skill.skillName}
                  icon={getSkillIcon(skill.skillName)}
                  description={skill.teacherName}
                  isVerified={skill.isVerified}
                  rating={skill.rating}
                  governorate={skill.governorate}
                  experienceLevel={skill.experienceLevel}
                  actionLabel="تواصل مع المدرّس"
                  onAction={staticAction}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {MOCK_TEACHERS.map((teacher) => (
                <Card
                  key={teacher.id}
                  className="flex min-w-0 flex-col justify-between gap-4 rounded-[14px] bg-white p-5 shadow-none"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={TeacherPhoto}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-full object-cover object-top"
                    />
                    <div className="min-w-0">
                      <h2 className="m-0 truncate text-base font-bold text-neutral-800">
                        {teacher.name}
                      </h2>
                      <p className="mb-0 mt-1 truncate text-xs text-neutral-500">
                        {teacher.location}
                      </p>
                      <p className="mb-0 mt-1 flex items-center gap-1 whitespace-nowrap text-xs text-primary-700">
                        <Star
                          size={12}
                          className="fill-accent-500 text-accent-500"
                          aria-hidden="true"
                        />
                        {teacher.rating} ({teacher.reviews})
                      </p>
                    </div>
                  </div>
                  <p className="my-2 min-h-10 text-xs leading-relaxed text-primary-400">
                    {teacher.skills.join(" · ")}
                  </p>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    className="h-11 w-full min-w-0 rounded-full px-3 text-sm"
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
