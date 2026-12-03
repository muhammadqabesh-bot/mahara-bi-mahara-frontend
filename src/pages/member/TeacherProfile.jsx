import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Link2, MapPin, Medal, Star } from "lucide-react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Button from "../../components/ui/Button";
import Chip from "../../components/ui/Chip";
import TeacherAvatar from "../../components/ui/TeacherAvatar";
import {
  getTeacherById,
  getTeacherReviews,
} from "../../api/teachers.api";
import { createConnectionRequest } from "../../api/requests.api";
import { getToken } from "../../utils/storage";

const EXPERIENCE_LEVEL_LABELS = {
  BEGINNER: "مبتدئ",
  INTERMEDIATE: "متوسط",
  ADVANCED: "متقدم",
  EXPERT: "خبير",
  1: "مبتدئ",
  2: "متوسط",
  3: "متقدم",
  4: "خبير",
};

function formatExperienceLevel(level) {
  return EXPERIENCE_LEVEL_LABELS[level] || level || "غير محدد";
}

function formatRating(rating) {
  return rating === null || rating === undefined || Number(rating) === 0
    ? "جديد"
    : Number(rating).toFixed(1);
}

function formatHourlyRate(rate) {
  if (rate === null || rate === undefined || rate === "") return "السعر غير محدد";
  const amount = Number(rate);
  return Number.isFinite(amount)
    ? `${amount.toLocaleString("en-US")} ل.س للساعة`
    : `${rate} ل.س للساعة`;
}

function getSocialLinks(socialLinks) {
  if (!Array.isArray(socialLinks)) return [];
  return socialLinks
    .map((item) => {
      if (typeof item === "string") {
        return { url: item, label: item };
      }
      return {
        url: item?.url || item?.Url || item?.link || item?.Link,
        label:
          item?.platform ||
          item?.Platform ||
          item?.name ||
          item?.Name ||
          item?.url ||
          item?.Url,
      };
    })
    .filter(({ url }) => {
      try {
        const parsed = new URL(url);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    });
}

function getSocialIcon() {
  return Link2;
}

function formatReviewDate(value) {
  if (!value) return "تاريخ غير محدد";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "تاريخ غير محدد"
    : date.toLocaleDateString("ar-SY", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
}

function LoadingState() {
  return (
    <p
      role="status"
      className="m-0 rounded-2xl border border-neutral-200 bg-white p-5 text-sm text-neutral-600"
    >
      جار تحميل الملف الشخصي...
    </p>
  );
}

function ErrorState({ error }) {
  return (
    <p
      role="alert"
      className="m-0 rounded-2xl border border-error/20 bg-white p-5 text-sm text-error"
    >
      {error?.message || "تعذر تحميل بيانات المدرّس."}
    </p>
  );
}

function ProfileStat({ icon: Icon, value, label, detail }) {
  return (
    <div className="flex min-w-0 items-center justify-center gap-2 sm:gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-400 text-accent-500 sm:h-12 sm:w-12">
        <Icon size={22} fill="currentColor" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="m-0 truncate text-lg font-extrabold leading-tight text-accent-500 sm:text-xl">
          {value}
          {detail && (
            <span className="ms-1 text-[0.6875rem] font-medium text-neutral-500">
              {detail}
            </span>
          )}
        </p>
        <p className="mb-0 mt-1 text-xs font-semibold text-primary-700">
          {label}
        </p>
      </div>
    </div>
  );
}

export default function TeacherProfile() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedSkillId, setSelectedSkillId] = useState(
    searchParams.get("skillId") || "",
  );
  const requestMutation = useMutation({
    mutationFn: createConnectionRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet", "dashboard"] });
    },
  });
  const teacherQuery = useQuery({
    queryKey: ["teachers", "profile", id],
    queryFn: ({ signal }) => getTeacherById(id, signal),
    enabled: Boolean(id),
  });
  const reviewsQuery = useQuery({
    queryKey: ["teachers", "reviews", id, 1, 10],
    queryFn: ({ signal }) => getTeacherReviews(id, { page: 1, limit: 10 }, signal),
    enabled: Boolean(id),
  });

  if (!id) {
    return <main className="mx-auto max-w-[52rem] px-4 py-8"><ErrorState error={new Error("معرّف المدرّس غير صالح.")} /></main>;
  }
  if (teacherQuery.isLoading) {
    return (
      <main className="mx-auto max-w-[52rem] space-y-4 px-4 py-8" dir="rtl">
        <LoadingState />
      </main>
    );
  }
  if (teacherQuery.isError) {
    return (
      <main className="mx-auto max-w-[52rem] space-y-4 px-4 py-8" dir="rtl">
        <ErrorState error={teacherQuery.error} />
      </main>
    );
  }

  const teacher = teacherQuery.data;
  const skills = Array.isArray(teacher?.skills) ? teacher.skills : [];
  const badges = Array.isArray(teacher?.badges) ? teacher.badges : [];
  const languages = Array.isArray(teacher?.languages) ? teacher.languages : [];
  const socialLinks = getSocialLinks(teacher?.socialLinks);
  const selectedSkill = skills.find(
    (skill) => String(skill.skillId) === String(selectedSkillId),
  );
  const submitContactRequest = () => {
    if (!selectedSkill) return;
    if (!getToken()) {
      navigate("/login");
      return;
    }

    requestMutation.mutate({
      teacherId: Number(teacher.id),
      skillId: Number(selectedSkill.skillId),
    });
  };
  const reviews = Array.isArray(reviewsQuery.data?.reviews)
    ? reviewsQuery.data.reviews
    : [];
  const reviewCount = Number(reviewsQuery.data?.pagination?.total) || 0;
  const averageRating =
    reviewsQuery.data?.averageRating ?? teacher?.averageRating;

  return (
    <main
      className="min-h-[calc(100dvh-76px)] bg-neutral-50 px-4 py-8 sm:px-7 lg:px-10"
      dir="rtl"
    >
      <div className="mx-auto max-w-[52rem] space-y-5">
        <section className="flex flex-col items-center gap-4 rounded-[1.125rem] bg-white p-5 text-center sm:flex-row sm:items-center sm:gap-5 sm:p-7 sm:text-right">
          <TeacherAvatar
            src={teacher?.profileImage}
            name={teacher?.fullName}
            className="h-20 w-20 rounded-full object-cover object-top sm:h-24 sm:w-24"
          />
          <div className="min-w-0 flex-1">
            {badges.length > 0 && (
              <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-accent-50 px-2.5 py-1 text-[0.6875rem] font-bold text-accent-700">
                <Medal size={13} aria-hidden="true" />
                {badges[0].name || "خبير في المجتمع"}
              </span>
            )}
            <h1 className="m-0 flex items-center justify-center gap-1.5 text-xl font-extrabold text-primary-800 sm:justify-start sm:text-2xl">
              {teacher?.fullName || "مدرّس"}
              {badges.length > 0 && (
                <BadgeCheck
                  size={19}
                  className="shrink-0 fill-sky-100 text-sky-600"
                  title={badges[0].name || "مدرّس موثّق"}
                  aria-label={badges[0].name || "مدرّس موثّق"}
                />
              )}
            </h1>
            <p className="mb-0 mt-2 text-sm leading-relaxed text-primary-400">
              {skills.length
                ? skills.map((skill) => skill.skillName).filter(Boolean).join(" · ")
                : "لم يضف المدرّس مهاراته بعد"}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              {socialLinks.map((social, index) => {
                const SocialIcon = getSocialIcon();
                return (
                  <a
                    key={`${social.url}-${index}`}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label || "رابط اجتماعي"}
                    title={social.label}
                    className="grid h-9 w-9 place-items-center rounded-full bg-primary-50 text-primary-700 transition-colors hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-primary-600"
                  >
                    <SocialIcon size={17} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        <section
          aria-label="إحصائيات المدرّس"
          className="grid grid-cols-1 gap-4 rounded-[1.125rem] border border-neutral-200 bg-white px-4 py-5 sm:grid-cols-3 sm:gap-2 sm:px-6"
        >
          <ProfileStat
            icon={Star}
            value={formatRating(averageRating)}
            label="التقييم"
            detail={reviewCount ? `(${reviewCount} تقييم)` : ""}
          />
          <ProfileStat
            icon={Medal}
            value={badges.length}
            label="الشارات"
          />
          <ProfileStat
            icon={MapPin}
            value={teacher?.governorate || "غير محددة"}
            label="المدينة"
          />
        </section>

        <section className="rounded-[1.125rem] border border-neutral-200 bg-white p-5 sm:p-6">
          <h2 className="m-0 text-base font-extrabold text-primary-800">
            نبذة عن المدرّس
          </h2>
          <p className="mb-0 mt-3 whitespace-pre-line text-sm leading-7 text-neutral-600">
            {teacher?.bio || "لم يضف المدرّس نبذة تعريفية بعد."}
          </p>
          <div className="mt-5 border-t border-neutral-100 pt-4">
            <h3 className="m-0 text-sm font-bold text-primary-800">اللغات</h3>
            {languages.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {languages.map((language, index) => (
                  <Chip key={`${language.id || language.name || language}-${index}`} size="sm" tone="soft">
                    {language.name || language.languageName || language}
                  </Chip>
                ))}
              </div>
            ) : (
              <p className="mb-0 mt-2 text-xs text-neutral-500">
                لا توجد لغات مضافة للملف بعد.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-[1.125rem] border border-neutral-200 bg-white p-4 sm:p-5">
          <h2 className="m-0 mb-4 text-base font-extrabold text-primary-800">
            المهارات والأسعار
          </h2>
          {skills.length ? (
            <div className="space-y-3">
              {skills.map((skill) => {
                const selected =
                  String(skill.skillId) === String(selectedSkillId);
                return (
                  <label
                    key={skill.skillId}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 transition-colors ${
                      selected
                        ? "border-2 border-blue-500"
                        : "border border-neutral-300 hover:border-primary-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="teacher-skill"
                      value={skill.skillId}
                      checked={selected}
                      onChange={() => setSelectedSkillId(String(skill.skillId))}
                      className="sr-only"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-neutral-800">
                        {skill.skillName} ({formatExperienceLevel(skill.experienceLevel)})
                      </span>
                      <span className="mt-1 block text-xs text-neutral-500">
                        {formatHourlyRate(skill.hourlyRate)}
                      </span>
                    </span>
                    {selected && (
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500" />
                    )}
                  </label>
                );
              })}
            </div>
          ) : (
            <p className="m-0 text-sm text-neutral-500">
              لا توجد مهارات متاحة لاختيارها.
            </p>
          )}
          <div className="mt-5 flex flex-col items-center">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={submitContactRequest}
              disabled={!selectedSkill || requestMutation.isPending}
              className="w-full max-w-[20rem]"
              title={
                selectedSkill
                  ? undefined
                  : "اختر مهارة أولاً لإرسال طلب التواصل"
              }
            >
              {requestMutation.isPending
                ? "جار الإرسال..."
                : "إرسال طلب تواصل"}
            </Button>
            {requestMutation.isSuccess && (
              <p
                role="status"
                className="mb-0 mt-3 text-center text-sm font-medium text-primary-700"
              >
                {typeof requestMutation.data?.message === "string"
                  ? requestMutation.data.message
                  : "تم إرسال طلب التواصل بنجاح، بانتظار موافقة المدرّس"}
              </p>
            )}
            {requestMutation.isError && (
              <p
                role="alert"
                className="mb-0 mt-3 text-center text-sm text-error"
              >
                {requestMutation.error.message}
              </p>
            )}
            <p className="mb-0 mt-3 text-center text-xs leading-5 text-neutral-500">
              راجع السعر قبل الإرسال.
              <br />
              لن يتم حجز رصيد عند طلب التواصل.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 text-base font-extrabold text-primary-800">
              تقييمات وآراء الطلاب
            </h2>
            <p className="m-0 text-sm font-semibold text-neutral-600">
              {formatRating(averageRating)}
              {reviewCount ? ` · ${reviewCount} تقييم` : ""}
            </p>
          </div>
          {reviewsQuery.isError ? (
            <p
              role="alert"
              className="m-0 rounded-2xl border border-error/20 bg-white p-5 text-sm text-error"
            >
              {reviewsQuery.error.message || "تعذر تحميل التقييمات."}
            </p>
          ) : reviewsQuery.isLoading ? (
            <p
              role="status"
              className="m-0 rounded-2xl border border-neutral-200 bg-white p-5 text-sm text-neutral-600"
            >
              جار تحميل التقييمات...
            </p>
          ) : reviews.length === 0 ? (
            <p className="m-0 rounded-2xl border border-neutral-200 bg-white p-6 text-center text-sm text-neutral-600">
              لا توجد تقييمات لهذا المدرّس بعد.
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((review, index) => (
                <article
                  key={`${review.reviewer?.id || "review"}-${review.createdAt || index}`}
                  className="rounded-[1.125rem] border border-neutral-200 bg-white p-4 sm:p-5"
                >
                  <div className="flex items-start gap-3">
                    <TeacherAvatar
                      src={review.reviewer?.profileImage}
                      name={review.reviewer?.fullName}
                      className="h-10 w-10 rounded-full object-cover object-top"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="m-0 truncate text-sm font-bold text-neutral-800">
                          {review.reviewer?.fullName || "طالب"}
                        </h3>
                        <time
                          dateTime={review.createdAt || undefined}
                          className="text-xs text-neutral-500"
                        >
                          {formatReviewDate(review.createdAt)}
                        </time>
                      </div>
                      <div
                        className="mt-1 flex items-center gap-0.5"
                        aria-label={`التقييم ${review.rating} من 5`}
                      >
                        {Array.from({ length: 5 }, (_, starIndex) => (
                          <Star
                            key={starIndex}
                            size={14}
                            className={
                              starIndex < Math.round(Number(review.rating) || 0)
                                ? "fill-accent-500 text-accent-500"
                                : "text-neutral-300"
                            }
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      {review.comment && (
                        <p className="mb-0 mt-2 whitespace-pre-line text-sm leading-6 text-neutral-600">
                          {review.comment}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
