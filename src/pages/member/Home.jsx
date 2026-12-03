import {
  CalendarDays,
  History,
  Presentation,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Chip from "../../components/ui/Chip";
import SkillCard from "../../components/ui/SkillCard";
import { useAuth } from "../../hooks/useAuth";
import ClockIcon from "../../assets/icons/ClockLanding.png";
import RocketIcon from "../../assets/icons/Roket.svg";
import TeacherPhoto from "../../assets/personLanding.png";
import Input from "../../components/ui/Input";
import { getSkillIcon } from "../../utils/skillIcons";

const suggestedSkills = [
  {
    id: 1,
    skillName: "موشن غرافيك",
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
    skillName: "برمجة",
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
    skillName: "الانكليزية",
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
    id: 6,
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
    skillName: "أساسيات التصميم",
    teacherName: "عمر عبد الرحمن",
    isVerified: true,
    rating: "4.8",
    hourlyRate: "19,000 ل.س / ساعة",
    governorate: "دمشق",
    experienceLevel: "متقدم",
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
    skillName: "الرسم الرقمي",
    teacherName: "عمر عبد الرحمن",
    isVerified: true,
    rating: "4.9",
    hourlyRate: "21,000 ل.س / ساعة",
    governorate: "حماة",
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
    skillName: "تصميم واجهات موبايل",
    teacherName: "عمر عبد الرحمن",
    isVerified: true,
    rating: "4.8",
    hourlyRate: "20,000 ل.س / ساعة",
    governorate: "اللاذقية",
    experienceLevel: "متقدم",
    duration: "4 ساعات",
  },
];

const suggestedTeachers = [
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
    rating: "4.5",
    reviews: 450,
    skills: ["موشن غرافيك", "غرافيك ديزاين", "المونتاج", "التعليق الصوتي"],
  },
  {
    id: 3,
    name: "عمر كمال",
    location: "مدينة حمص",
    rating: "4.5",
    reviews: 450,
    skills: ["موشن غرافيك", "غرافيك ديزاين", "المونتاج", "التعليق الصوتي"],
  },
  {
    id: 4,
    name: "علي معطي",
    location: "مدينة حمص",
    rating: "4.5",
    reviews: 450,
    skills: ["موشن غرافيك", "غرافيك ديزاين", "المونتاج", "التعليق الصوتي"],
  },
  {
    id: 5,
    name: "عايد سالم",
    location: "مدينة حمص",
    rating: "4.5",
    reviews: 450,
    skills: ["موشن غرافيك", "غرافيك ديزاين", "المونتاج", "التعليق الصوتي"],
  },
  {
    id: 6,
    name: "جميل أحمد",
    location: "مدينة حمص",
    rating: "4.5",
    reviews: 450,
    skills: ["موشن غرافيك", "غرافيك ديزاين", "المونتاج", "التعليق الصوتي"],
  },
];

const staticAction = () => {};
const skillFilters = [
  "جميع المهارات",
  "موشن غرافيك",
  "التصميم الغرافيكي",
  "تصميم الواجهات",
  "التعليق الصوتي",
  "المحادثة",
  "فن الإلقاء",
];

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
  const { user } = useAuth();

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
                أهلاً {user?.FullName || "محمد"}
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
            <StatItem icon={Presentation} label="حجوزات قادمة" value="10" />
            <StatItem icon={History} label="ساعة تعلمتها" value="22" />
            <StatItem icon={CalendarDays} label="ساعة علمتها" value="26" />
          </section>

          <section id="home-search-section" className="space-y-3">
            <div className="flex h-[42px] items-center gap-2 rounded-full border border-primary-100 bg-white p-1">
              <button
                type="button"
                aria-label="بحث"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-700 text-white transition hover:bg-primary-800"
              >
                <Search size={16} aria-hidden="true" />
              </button>

              <Input id="home-search" className="min-w-0 flex-1">
                <Input.Field
                  name="search"
                  type="search"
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
                className="h-9 w-9 min-w-0 shrink-0 rounded-full p-0 text-primary-700"
              >
                <SlidersHorizontal size={17} aria-hidden="true" />
              </Button>
            </div>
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
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {suggestedSkills.slice(0, 9).map((skill) => (
              <div key={skill.id} className="rounded-[14px] bg-white">
                <SkillCard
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
                >
                </SkillCard>
              </div>
            ))}
          </div>
        </section>

        <section id="suggested-teachers" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="m-0 text-base font-extrabold text-primary-800">
              المدرّسون المقترحون
            </h2>
            <a
              href="#suggested-teachers"
              className="text-xs font-bold text-accent-600 transition-colors hover:text-accent-700"
            >
              عرض الكل
            </a>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {suggestedTeachers.map((teacher) => (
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
                    <h3 className="m-0 truncate text-base font-bold text-neutral-800">
                      {teacher.name}
                    </h3>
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
                <p className="mb-0 my-2 min-h-10 text-xs leading-relaxed text-primary-400">
                  {teacher.skills.join(" · ")}
                </p>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className="h-11 min-w-0 w-full rounded-full px-3 text-sm"
                >
                  عرض الملف الشخصي
                </Button>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
