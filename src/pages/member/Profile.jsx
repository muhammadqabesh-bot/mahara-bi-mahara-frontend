import { useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  BookOpen,
  Check,
  Clock3,
  ExternalLink,
  Globe,
  Languages,
  Link2,
  MapPin,
  Medal,
  Pencil,
  Plus,
  Save,
  Settings,
  Shield,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useProfile, useProfileMutation } from "../../hooks/useProfile";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Chip from "../../components/ui/Chip";
import Input from "../../components/ui/Input";
import TeacherAvatar from "../../components/ui/TeacherAvatar";
import {
  PROFILE_GOVERNORATES,
  PROFILE_LANGUAGES,
  PROFILE_SKILL_CATALOG,
} from "../../api/profile.api";

const EXPERIENCE_LABELS = {
  1: "مبتدئ",
  2: "متوسط",
  3: "متقدم",
  4: "خبير",
  BEGINNER: "مبتدئ",
  INTERMEDIATE: "متوسط",
  ADVANCED: "متقدم",
  EXPERT: "خبير",
};
const SOCIAL_PLATFORMS = ["LinkedIn", "GitHub", "Behance", "Instagram", "Website"];
const STATUS_LABELS = {
  PENDING: "قيد المراجعة",
  APPROVED: "مقبول",
  REJECTED: "مرفوض",
};

function getExperienceLabel(level) {
  return EXPERIENCE_LABELS[String(level).toUpperCase()] || "غير محدد";
}

function getSkillName(skill) {
  return (
    skill.skillName ||
    skill.SkillName ||
    PROFILE_SKILL_CATALOG.find(
      (item) => String(item.id) === String(skill.skillId ?? skill.SkillId),
    )?.name ||
    "مهارة"
  );
}

function getLanguageItems(languages) {
  if (!Array.isArray(languages)) return [];
  return languages
    .map((language) => {
      if (typeof language === "number" || typeof language === "string") {
        return PROFILE_LANGUAGES.find(
          (item) =>
            String(item.id) === String(language) ||
            item.code === String(language) ||
            item.name === String(language),
        );
      }
      const id = language?.id ?? language?.Id ?? language?.languageId;
      return (
        PROFILE_LANGUAGES.find((item) => String(item.id) === String(id)) || {
          id,
          name: language?.name || language?.Name || language?.languageName,
        }
      );
    })
    .filter((language) => language?.name);
}

function getSocialItems(links) {
  if (!Array.isArray(links)) return [];
  return links
    .map((link) => ({
      platform: link?.platform || link?.Platform || "رابط",
      url: link?.url || link?.Url || "",
    }))
    .filter((link) => {
      try {
        const url = new URL(link.url);
        return url.protocol === "https:" || url.protocol === "http:";
      } catch {
        return false;
      }
    });
}

function formatDate(value) {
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

function SectionHeading({ icon: Icon, title, action }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="m-0 flex items-center gap-2 text-base font-extrabold text-primary-800 sm:text-lg">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-50 text-primary-700">
          <Icon size={18} aria-hidden="true" />
        </span>
        {title}
      </h2>
      {action}
    </div>
  );
}

function Dialog({ title, onClose, children, wide = false }) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-neutral-900/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[90dvh] w-full overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-5 shadow-xl sm:p-6 ${
          wide ? "max-w-2xl" : "max-w-lg"
        }`}
        dir="rtl"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="m-0 text-lg font-extrabold text-primary-800">{title}</h2>
          <Button
            type="button"
            variant="ghostSoft"
            size="icon"
            aria-label="إغلاق"
            onClick={onClose}
            className="h-9 w-9 rounded-full"
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </div>
        {children}
      </section>
    </div>
  );
}

function FormField({ id, label, value, onChange, ...inputProps }) {
  return (
    <Input id={id}>
      <Input.Label>{label}</Input.Label>
      <Input.Field value={value} onChange={onChange} {...inputProps} />
    </Input>
  );
}

function SkillList({ title, description, type, skills, onEdit, onDelete, onAdd }) {
  const isOffer = type === "OFFER";
  const Icon = isOffer ? BookOpen : Globe;

  return (
    <Card className="p-4 sm:p-5">
      <SectionHeading
        icon={Icon}
        title={title}
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onAdd(type)}
            className="min-w-0"
          >
            <Plus size={16} aria-hidden="true" />
            إضافة مهارة
          </Button>
        }
      />
      <p className="mb-4 mt-0 text-sm leading-6 text-neutral-500">
        {description}
      </p>
      {skills.length ? (
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
          {skills.map((skill) => {
            const cannotRemoveLast = !isOffer && skills.length <= 1;
            return (
              <li
                key={skill.id}
                className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="m-0 truncate text-sm font-bold text-neutral-800">
                      {getSkillName(skill)}
                    </h3>
                    <p className="mb-0 mt-1 text-xs text-neutral-600">
                      مستوى الخبرة: {getExperienceLabel(skill.experienceLevel)}
                    </p>
                    {isOffer && (
                      <p className="mb-0 mt-2 text-sm font-bold text-primary-700">
                        {skill.hourlyRate === null || skill.hourlyRate === undefined
                          ? "السعر غير متاح من الخادم"
                          : `${Number(skill.hourlyRate).toLocaleString("en-US")} SYP / ساعة`}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="ghostSoft"
                      size="icon"
                      aria-label={`تعديل ${getSkillName(skill)}`}
                      onClick={() => onEdit(type, skill)}
                      className="h-9 w-9 text-primary-700"
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghostSoft"
                      size="icon"
                      aria-label={`حذف ${getSkillName(skill)}`}
                      title={
                        cannotRemoveLast
                          ? "يجب الإبقاء على مهارة تعلّم واحدة على الأقل"
                          : undefined
                      }
                      disabled={cannotRemoveLast}
                      onClick={() => onDelete(type, skill)}
                      className="h-9 w-9 text-error"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </Button>
                  </div>
                </div>
                {cannotRemoveLast && (
                  <p className="mb-0 mt-2 text-[0.6875rem] leading-5 text-neutral-500">
                    يشترط النظام وجود مهارة واحدة على الأقل ترغب بتعلّمها.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500">
          لا توجد مهارات في هذه القائمة بعد. أضف مهارة للبدء.
        </div>
      )}
    </Card>
  );
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const profileQuery = useProfile();
  const profileMutation = useProfileMutation();
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [skillDraft, setSkillDraft] = useState(null);
  const [skillRequestName, setSkillRequestName] = useState("");
  const [settingsDraft, setSettingsDraft] = useState({
    phoneNumber: null,
    password: "",
  });
  const profile = profileQuery.data?.profile;
  const languages = getLanguageItems(profile?.languages);
  const socialLinks = getSocialItems(profile?.socialLinks);

  const openProfileEditor = () => {
    setDialog({
      type: "profile",
      draft: {
        fullName: profile.fullName || "",
        bio: profile.bio || "",
        governorate: profile.governorate || "",
        address: profile.address || "",
        profileImage: profile.profileImage || "",
        imageFile: null,
      },
    });
  };

  const saveAction = async (action, successText) => {
    setNotice("");
    setNoticeIsError(false);
    try {
      const result = await profileMutation.mutateAsync(action);
      setNotice(result.message || successText);
      if (result.profile && updateUser) {
        updateUser({
          ...(user || {}),
          FullName: result.profile.fullName,
          ProfileImage: result.profile.profileImage,
          PhoneNumber: result.profile.phoneNumber,
        });
      }
      return true;
    } catch (error) {
      setNotice(error.message || "تعذر حفظ التغييرات.");
      setNoticeIsError(true);
      return false;
    }
  };

  const openSkillEditor = (type, skill = null) => {
    setSkillDraft({
      type,
      id: skill?.id,
      skillId: skill?.skillId ?? "",
      experienceLevel: String(skill?.experienceLevel ?? ""),
      hourlyRate: skill?.hourlyRate ?? "",
    });
    setDialog({ type: skill ? "edit-skill" : "add-skill" });
  };

  const removeSkill = async (type, skill) => {
    if (type === "SEEK" && profile.seekSkills.length <= 1) return;
    if (!window.confirm(`هل تريد حذف مهارة «${getSkillName(skill)}»؟`)) return;
    await saveAction(
      { type: "delete-skill", payload: { id: skill.id, type } },
      "تم حذف المهارة.",
    );
  };

  const submitProfile = async (event) => {
    event.preventDefault();
    const saved = await saveAction(
      { type: "update-profile", payload: dialog.draft },
      "تم تحديث الملف الشخصي.",
    );
    if (saved) setDialog(null);
  };

  const submitSkill = async (event) => {
    event.preventDefault();
    const selected = PROFILE_SKILL_CATALOG.find(
      (skill) => String(skill.id) === String(skillDraft.skillId),
    );
    if (!selected) {
      setNotice("اختر مهارة من القائمة المركزية.");
      setNoticeIsError(true);
      return;
    }

    const key = skillDraft.type === "OFFER" ? "offerSkills" : "seekSkills";
    const duplicate = profile[key].some(
      (skill) =>
        String(skill.skillId) === String(selected.id) &&
        String(skill.id) !== String(skillDraft.id),
    );
    if (duplicate) {
      setNotice("هذه المهارة موجودة في القائمة بالفعل.");
      setNoticeIsError(true);
      return;
    }

    const payload = {
      ...skillDraft,
      skillId: selected.id,
      skillName: selected.name,
      experienceLevel: Number(skillDraft.experienceLevel),
      ...(skillDraft.type === "OFFER"
        ? { hourlyRate: Number(skillDraft.hourlyRate) }
        : {}),
    };
    const saved = await saveAction(
      {
        type: skillDraft.id ? "update-skill" : "add-skill",
        payload,
      },
      "تم حفظ المهارة.",
    );
    if (saved) {
      setDialog(null);
      setSkillDraft(null);
    }
  };

  const submitSkillRequest = async (event) => {
    event.preventDefault();
    if (!skillRequestName.trim()) return;
    const saved = await saveAction(
      {
        type: "skill-request",
        payload: { name: skillRequestName.trim() },
      },
      "تم إرسال طلب إضافة المهارة.",
    );
    if (saved) setSkillRequestName("");
  };

  const submitLanguages = async (event) => {
    event.preventDefault();
    const saved = await saveAction(
      {
        type: "update-languages",
        payload: dialog.selected,
      },
      "تم تحديث اللغات.",
    );
    if (saved) setDialog(null);
  };

  const submitSocialLinks = async (event) => {
    event.preventDefault();
    const validLinks = dialog.links.filter((link) => link.url.trim());
    const invalidLink = validLinks.find((link) => {
      try {
        const url = new URL(link.url);
        return url.protocol !== "https:" && url.protocol !== "http:";
      } catch {
        return true;
      }
    });
    if (invalidLink) {
      setNotice("أدخل رابطاً صحيحاً يبدأ بـ https:// أو http://");
      setNoticeIsError(true);
      return;
    }

    const saved = await saveAction(
      { type: "update-social-links", payload: validLinks },
      "تم حفظ الروابط.",
    );
    if (saved) setDialog(null);
  };

  const submitSettings = async (event) => {
    event.preventDefault();
    const saved = await saveAction(
      {
        type: "update-account",
        payload: {
          phoneNumber: settingsDraft.phoneNumber ?? profile.phoneNumber ?? "",
        },
      },
      "تم تحديث إعدادات الحساب محلياً.",
    );
    if (saved) {
      setSettingsDraft((current) => ({ ...current, password: "" }));
    }
    if (settingsDraft.password) {
      setNotice((current) =>
        `${current} كلمة المرور لم تتغير؛ لا تتوفر نقطة API مخصصة لتحديثها بعد.`,
      );
    }
  };

  if (profileQuery.isLoading) {
    return (
      <main className="mx-auto max-w-[72rem] px-4 py-10" dir="rtl">
        <Card className="animate-pulse p-8 text-sm text-neutral-500">
          جار تحميل الملف الشخصي...
        </Card>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="mx-auto max-w-[72rem] px-4 py-10" dir="rtl">
        <Card className="p-8 text-sm text-error">
          {profileQuery.error?.message || "تعذر تحميل بيانات الحساب."}
        </Card>
      </main>
    );
  }

  const teachingHours =
    profile.teachingHours === null || profile.teachingHours === undefined
      ? null
      : Math.max(0, Number(profile.teachingHours) || 0);
  const requiredHours =
    profile.requiredTeachingHours === null ||
    profile.requiredTeachingHours === undefined
      ? null
      : Math.max(1, Number(profile.requiredTeachingHours) || 1);
  const hasVerificationHours = teachingHours !== null && requiredHours !== null;
  const verificationProgress =
    !hasVerificationHours
      ? 0
      : Math.min(100, (teachingHours / requiredHours) * 100);
  const reviewCount =
    profile.reviewCount === null || profile.reviewCount === undefined
      ? null
      : Number(profile.reviewCount);
  const reviewCountLabel =
    reviewCount === null ? "عدد التقييمات غير متاح" : `${reviewCount} تقييم`;
  const averageRating = profile.averageRating
    ? Number(profile.averageRating).toFixed(1)
    : "جديد";

  return (
    <main
      className="min-h-[calc(100dvh-76px)] bg-neutral-50 px-4 py-7 sm:px-7 sm:py-9 lg:px-10"
      dir="rtl"
    >
      <div className="mx-auto max-w-[72rem] space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 mt-0 text-xs font-bold tracking-wide text-accent-600">
              مساحتك في مهارة بمهارة
            </p>
            <h1 className="m-0 text-2xl font-extrabold text-primary-800 sm:text-3xl">
              ملفي الشخصي
            </h1>
          </div>
          <span className="text-xs text-neutral-500">
            حدّث معلوماتك ومهاراتك لتكون أقرب لمجتمع التعلّم
          </span>
        </div>

        {profileQuery.data.source === "mock" && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
          >
            <AlertTriangle className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
            <p className="m-0">
              تعرض الصفحة بيانات تجريبية قابلة للتعديل محلياً
              {profileQuery.data.fallbackMessage
                ? ` لأن تحميل بيانات الخادم تعذّر: ${profileQuery.data.fallbackMessage}`
                : "."}
            </p>
          </div>
        )}

        {notice && (
          <div
            role={noticeIsError ? "alert" : "status"}
            className={`rounded-xl border px-4 py-3 text-sm leading-6 ${
              noticeIsError
                ? "border-error/25 bg-error/5 text-error"
                : "border-primary-100 bg-primary-50 text-primary-800"
            }`}
          >
            {notice}
          </div>
        )}

        <Card className="overflow-hidden">
          <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="flex min-w-0 flex-col items-center gap-5 text-center sm:flex-row sm:text-right">
              <TeacherAvatar
                src={profile.profileImage}
                name={profile.fullName}
                className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-md ring-1 ring-primary-100 sm:h-28 sm:w-28"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <h2 className="m-0 text-xl font-extrabold text-primary-800 sm:text-2xl">
                    {profile.fullName || "مستخدم"}
                  </h2>
                  {profile.isVerified ? (
                    <BadgeCheck
                      size={21}
                      className="fill-sky-100 text-sky-600"
                      title="حساب موثّق"
                      aria-label="حساب موثّق"
                    />
                  ) : (
                    <Chip size="sm" tone="soft" className="text-[0.6875rem]">
                      بانتظار التوثيق
                    </Chip>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-neutral-600 sm:justify-start">
                  {profile.governorate && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={15} aria-hidden="true" />
                      {profile.governorate}
                    </span>
                  )}
                  {profile.address && (
                    <span className="text-neutral-500">{profile.address}</span>
                  )}
                  <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-700">
                    <Star
                      size={15}
                      className="fill-accent-500 text-accent-500"
                      aria-hidden="true"
                    />
                    {averageRating} ({reviewCountLabel})
                  </span>
                </div>
                <p className="mb-0 mt-3 max-w-3xl text-sm leading-7 text-neutral-600">
                  {profile.bio || "أضف نبذة قصيرة لتعرّف الآخرين بك."}
                </p>
                {!profile.isVerified && hasVerificationHours && (
                  <div className="mt-4 max-w-xl">
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                      <span className="font-semibold text-primary-800">
                        التقدم نحو توثيق الحساب
                      </span>
                      <span className="text-neutral-600">
                        {teachingHours} / {requiredHours} ساعة تدريس
                      </span>
                    </div>
                    <div
                      className="h-2 overflow-hidden rounded-full bg-primary-100"
                      role="progressbar"
                      aria-valuenow={Math.min(teachingHours, requiredHours)}
                      aria-valuemin={0}
                      aria-valuemax={requiredHours}
                      aria-label="التقدم نحو توثيق الحساب"
                    >
                      <div
                        className="h-full rounded-full bg-accent-500 transition-[width]"
                        style={{ width: `${verificationProgress}%` }}
                      />
                    </div>
                  </div>
                )}
                {!profile.isVerified && !hasVerificationHours && (
                  <p className="mb-0 mt-3 text-xs text-neutral-500">
                    لم يرسل الخادم بيانات ساعات التدريس اللازمة لعرض تقدم التوثيق.
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-2 lg:max-w-[14rem] lg:justify-end">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={openProfileEditor}
              >
                <Pencil size={15} aria-hidden="true" />
                تعديل الملف الشخصي
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSettingsDraft({
                    phoneNumber: profile.phoneNumber || "",
                    password: "",
                  });
                  document.getElementById("account-settings")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
              >
                <Settings size={15} aria-hidden="true" />
                إعدادات الحساب
              </Button>
            </div>
          </div>
        </Card>

        <section aria-label="قوائم المهارات" className="grid gap-5 lg:grid-cols-2">
          <SkillList
            type="OFFER"
            title="مهارات أستطيع تدريسها"
            description="المهارات التي تقدمها للآخرين، مع مستوى خبرتك وأجرك لكل ساعة."
            skills={profile.offerSkills}
            onEdit={openSkillEditor}
            onDelete={removeSkill}
            onAdd={openSkillEditor}
          />
          <SkillList
            type="SEEK"
            title="مهارات أريد تعلّمها"
            description="المهارات التي تبحث عن شريك يساعدك على تعلّمها."
            skills={profile.seekSkills}
            onEdit={openSkillEditor}
            onDelete={removeSkill}
            onAdd={openSkillEditor}
          />
        </section>

        <Card className="p-4 sm:p-5">
          <SectionHeading
            icon={Languages}
            title="اللغات التي أتحدثها"
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setDialog({
                    type: "languages",
                    selected: languages.map((language) => language.id),
                  })
                }
              >
                <Pencil size={15} aria-hidden="true" />
                إدارة اللغات
              </Button>
            }
          />
          <div className="flex flex-wrap gap-2">
            {languages.length ? (
              languages.map((language) => (
                <Chip key={language.id || language.name} size="sm" tone="soft">
                  {language.name}
                </Chip>
              ))
            ) : (
              <p className="m-0 text-sm text-neutral-500">لم تضف لغات إلى ملفك بعد.</p>
            )}
          </div>
        </Card>

        <Card className="p-4 sm:p-5">
          <SectionHeading
            icon={Link2}
            title="روابط التواصل"
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setDialog({
                    type: "social",
                    links: socialLinks.length
                      ? socialLinks.map((link) => ({ ...link }))
                      : [{ platform: "LinkedIn", url: "" }],
                  })
                }
              >
                <Pencil size={15} aria-hidden="true" />
                إضافة / تعديل الروابط
              </Button>
            }
          />
          {socialLinks.length ? (
            <div className="flex flex-wrap gap-2">
              {socialLinks.map((link, index) => (
                <a
                  key={`${link.platform}-${index}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-3 py-2 text-sm font-semibold text-primary-700 transition-colors hover:border-primary-300 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
                >
                  <Link2 size={15} aria-hidden="true" />
                  {link.platform}
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              ))}
            </div>
          ) : (
            <p className="m-0 text-sm text-neutral-500">أضف روابطك المهنية لتسهيل التواصل.</p>
          )}
        </Card>

        <Card className="p-4 sm:p-5">
          <SectionHeading icon={Medal} title="شاراتي" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {profile.badges.length ? (
              profile.badges.map((badge, index) => {
                const earned = Boolean(
                  badge.earned ?? badge.isEarned ?? badge.IsEarned ?? badge.acquired,
                );
                return (
                  <article
                    key={badge.id || badge.name || index}
                    className={`rounded-xl border p-4 ${
                      earned
                        ? "border-accent-200 bg-accent-50/60"
                        : "border-neutral-200 bg-neutral-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
                          earned
                            ? "bg-accent-100 text-accent-700"
                            : "bg-neutral-200 text-neutral-500"
                        }`}
                      >
                        {badge.iconUrl || badge.IconUrl ? (
                          <img
                            src={badge.iconUrl || badge.IconUrl}
                            alt=""
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : earned ? (
                          <Medal size={19} aria-hidden="true" />
                        ) : (
                          <Shield size={19} aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <h3 className="m-0 text-sm font-bold text-neutral-800">
                          {badge.name || badge.Name || "شارة"}
                        </h3>
                        <p className="mb-0 mt-1 text-xs leading-5 text-neutral-600">
                          {badge.description || badge.Description || "شارة تقديرية للمشاركة في المجتمع."}
                        </p>
                        <span
                          className={`mt-2 inline-flex items-center gap-1 text-[0.6875rem] font-bold ${
                            earned ? "text-primary-700" : "text-neutral-500"
                          }`}
                        >
                          {earned ? (
                            <Check size={13} aria-hidden="true" />
                          ) : (
                            <Clock3 size={13} aria-hidden="true" />
                          )}
                          {earned ? "تم الحصول عليها" : "لم تُكتسب بعد"}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <p className="m-0 text-sm text-neutral-500">لا توجد شارات في الملف حالياً.</p>
            )}
          </div>
        </Card>
        <Card className="p-4 sm:p-5">
          <SectionHeading icon={AlertTriangle} title="الإنذارات" />
          {profile.warnings.length ? (
            <ul className="m-0 list-none space-y-3 p-0">
              {profile.warnings.map((warning, index) => (
                <li
                  key={warning.id || index}
                  className="rounded-xl border border-amber-200 bg-amber-50 p-4"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <strong className="text-sm text-amber-900">
                      {warning.type || warning.Type || "إنذار"}
                    </strong>
                    <time className="text-xs text-amber-800">
                      {formatDate(warning.date || warning.createdAt || warning.CreatedAt)}
                    </time>
                  </div>
                  <p className="mb-0 mt-2 text-sm leading-6 text-amber-900">
                    {warning.description ||
                      warning.reason ||
                      warning.Reason ||
                      "لا يوجد وصف إضافي."}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <Check size={18} aria-hidden="true" />
              لا توجد إنذارات مسجلة على حسابك.
            </div>
          )}
        </Card>

        <Card className="p-4 sm:p-5">
          <SectionHeading icon={Plus} title="طلب إضافة مهارة" />
          <form onSubmit={submitSkillRequest} className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <FormField
              id="requested-skill-name"
              label="المهارة التي لم تجدها"
              value={skillRequestName}
              onChange={(event) => setSkillRequestName(event.target.value)}
              placeholder="مثال: تحليل البيانات"
              required
              maxLength={100}
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!skillRequestName.trim() || profileMutation.isPending}
              className="self-end"
            >
              إرسال طلب للإدارة
            </Button>
          </form>
          <p className="mb-3 mt-2 text-xs leading-5 text-neutral-500">
            سيظهر الطلب هنا بحالة قيد المراجعة بعد إرساله.
          </p>
          {profile.skillRequests.length ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {profile.skillRequests.map((request, index) => {
                const status = String(request.status || request.Status || "Pending").toUpperCase();
                return (
                  <div
                    key={request.id || index}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-200 px-3 py-2.5"
                  >
                    <div>
                      <p className="m-0 text-sm font-semibold text-neutral-800">
                        {request.name || request.Name}
                      </p>
                      <time className="mt-1 block text-[0.6875rem] text-neutral-500">
                        {formatDate(request.createdAt || request.CreatedAt)}
                      </time>
                    </div>
                    <Chip
                      size="sm"
                      tone={status === "APPROVED" ? "primary" : "soft"}
                      className={
                        status === "REJECTED"
                          ? "bg-error/10 text-error hover:bg-error/10"
                          : ""
                      }
                    >
                      {STATUS_LABELS[status] || request.status || status}
                    </Chip>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="m-0 text-sm text-neutral-500">لا توجد طلبات مهارات سابقة.</p>
          )}
        </Card>

        <Card id="account-settings" className="scroll-mt-24 p-4 sm:p-5">
          <SectionHeading icon={Settings} title="إعدادات الحساب" />
          <p className="mb-4 mt-0 text-sm leading-6 text-neutral-500">
            إدارة بيانات الدخول. تغييرات الهاتف وكلمة المرور تعمل محلياً حتى يكتمل عقد API الخاص بها.
          </p>
          <form
            onSubmit={submitSettings}
            className="grid gap-4 sm:grid-cols-2"
          >
            <FormField
              id="account-phone"
              label="رقم الهاتف"
              type="tel"
              value={settingsDraft.phoneNumber ?? profile.phoneNumber ?? ""}
              onChange={(event) =>
                setSettingsDraft((current) => ({
                  ...current,
                  phoneNumber: event.target.value,
                }))
              }
              autoComplete="tel"
            />
            <FormField
              id="account-new-password"
              label="كلمة مرور جديدة"
              type="password"
              value={settingsDraft.password}
              onChange={(event) =>
                setSettingsDraft((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
              autoComplete="new-password"
              placeholder="اتركها فارغة دون تغيير"
            />
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <Button
                type="submit"
                variant="outline"
                size="sm"
                disabled={profileMutation.isPending}
              >
                <Save size={15} aria-hidden="true" />
                حفظ إعدادات الحساب
              </Button>
              <Button
                type="button"
                variant="ghostSoft"
                size="sm"
                disabled
                title="يتطلب حذف الحساب عقد API مخصصاً"
                className="text-error"
              >
                <Trash2 size={15} aria-hidden="true" />
                حذف الحساب غير متاح حالياً
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {dialog?.type === "profile" && (
        <Dialog
          title="تعديل الملف الشخصي"
          onClose={() => setDialog(null)}
          wide
        >
          <form onSubmit={submitProfile} className="space-y-4">
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <TeacherAvatar
                src={dialog.draft.profileImage}
                name={dialog.draft.fullName}
                className="h-20 w-20 rounded-full object-cover"
              />
              <Input id="profile-image">
                <Input.Label>الصورة الشخصية</Input.Label>
                <Input.Field
                  type="file"
                  accept="image/*"
                  className="h-auto py-2 text-sm file:me-3 file:rounded-lg file:border-0 file:bg-primary-50 file:px-3 file:py-2 file:font-semibold file:text-primary-700"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    if (file.size > 1_000_000) {
                      setNotice("حجم الصورة يجب ألا يتجاوز 1 ميغابايت.");
                      setNoticeIsError(true);
                      event.target.value = "";
                      return;
                    }
                    const reader = new FileReader();
                    reader.onload = () => {
                      setDialog((current) => ({
                        ...current,
                        draft: {
                          ...current.draft,
                          profileImage: String(reader.result || ""),
                          imageFile: file,
                        },
                      }));
                    };
                    reader.onerror = () => {
                      setNotice("تعذرت قراءة الصورة المختارة.");
                      setNoticeIsError(true);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </Input>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id="profile-full-name"
                label="الاسم الكامل"
                value={dialog.draft.fullName}
                onChange={(event) =>
                  setDialog((current) => ({
                    ...current,
                    draft: { ...current.draft, fullName: event.target.value },
                  }))
                }
                required
                maxLength={100}
              />
              <Input id="profile-governorate">
                <Input.Label>المحافظة</Input.Label>
                <select
                  value={dialog.draft.governorate}
                  onChange={(event) =>
                    setDialog((current) => ({
                      ...current,
                      draft: { ...current.draft, governorate: event.target.value },
                    }))
                  }
                  className="h-12 w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 text-base text-text-main focus:border-primary-600 focus:outline-none"
                >
                  <option value="">اختر المحافظة</option>
                  {PROFILE_GOVERNORATES.map((governorate) => (
                    <option key={governorate.id} value={governorate.name}>
                      {governorate.name}
                    </option>
                  ))}
                </select>
              </Input>
              <FormField
                id="profile-address"
                label="العنوان التفصيلي"
                value={dialog.draft.address}
                onChange={(event) =>
                  setDialog((current) => ({
                    ...current,
                    draft: { ...current.draft, address: event.target.value },
                  }))
                }
                maxLength={160}
              />
              <Input id="profile-bio" className="sm:col-span-2">
                <Input.Label>نبذة تعريفية</Input.Label>
                <textarea
                  value={dialog.draft.bio}
                  onChange={(event) =>
                    setDialog((current) => ({
                      ...current,
                      draft: { ...current.draft, bio: event.target.value },
                    }))
                  }
                  rows={4}
                  maxLength={600}
                  className="w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 py-2 text-base leading-7 text-text-main focus:border-primary-600 focus:outline-none"
                />
              </Input>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setDialog(null)}>
                إلغاء
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={profileMutation.isPending || !dialog.draft.fullName.trim()}
              >
                <Save size={15} aria-hidden="true" />
                حفظ التغييرات
              </Button>
            </div>
          </form>
        </Dialog>
      )}

      {(dialog?.type === "add-skill" || dialog?.type === "edit-skill") && skillDraft && (
        <Dialog
          title={dialog.type === "add-skill" ? "إضافة مهارة" : "تعديل المهارة"}
          onClose={() => setDialog(null)}
        >
          <form onSubmit={submitSkill} className="space-y-4">
            <Input id="skill-kind">
              <Input.Label>نوع القائمة</Input.Label>
              <div className="rounded-xl bg-primary-50 px-3 py-2.5 text-sm font-bold text-primary-800">
                {skillDraft.type === "OFFER"
                  ? "مهارات أستطيع تدريسها"
                  : "مهارات أريد تعلّمها"}
              </div>
            </Input>
            <Input id="skill-catalog">
              <Input.Label>المهارة</Input.Label>
              <select
                value={skillDraft.skillId}
                disabled={dialog.type === "edit-skill"}
                onChange={(event) =>
                  setSkillDraft((current) => ({
                    ...current,
                    skillId: event.target.value,
                  }))
                }
                required
                className="h-12 w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 text-base text-text-main focus:border-primary-600 focus:outline-none disabled:bg-neutral-100"
              >
                <option value="">اختر من المهارات المتاحة</option>
                {PROFILE_SKILL_CATALOG.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name}
                  </option>
                ))}
              </select>
            </Input>
            <Input id="skill-experience">
              <Input.Label>مستوى الخبرة</Input.Label>
              <select
                value={skillDraft.experienceLevel}
                onChange={(event) =>
                  setSkillDraft((current) => ({
                    ...current,
                    experienceLevel: event.target.value,
                  }))
                }
                required
                className="h-12 w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 text-base text-text-main focus:border-primary-600 focus:outline-none"
              >
                <option value="">اختر المستوى</option>
                {Object.entries({
                  1: "مبتدئ",
                  2: "متوسط",
                  3: "متقدم",
                  4: "خبير",
                }).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Input>
            {skillDraft.type === "OFFER" && (
              <FormField
                id="skill-hourly-rate"
                label="سعر الساعة (SYP)"
                type="number"
                min="1"
                value={skillDraft.hourlyRate}
                onChange={(event) =>
                  setSkillDraft((current) => ({
                    ...current,
                    hourlyRate: event.target.value,
                  }))
                }
                required
              />
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setDialog(null)}>
                إلغاء
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={profileMutation.isPending}
              >
                حفظ المهارة
              </Button>
            </div>
          </form>
        </Dialog>
      )}

      {dialog?.type === "languages" && (
        <Dialog title="إدارة اللغات" onClose={() => setDialog(null)}>
          <form onSubmit={submitLanguages} className="space-y-5">
            <p className="m-0 text-sm leading-6 text-neutral-600">
              اختر اللغات من القائمة المعتمدة فقط.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {PROFILE_LANGUAGES.map((language) => {
                const selected = dialog.selected.some(
                  (id) => String(id) === String(language.id),
                );
                return (
                  <Chip
                    key={language.id}
                    size="md"
                    active={selected}
                    onClick={() =>
                      setDialog((current) => ({
                        ...current,
                        selected: selected
                          ? current.selected.filter(
                              (id) => String(id) !== String(language.id),
                            )
                          : [...current.selected, language.id],
                      }))
                    }
                    className="w-full justify-between"
                  >
                    {language.name}
                    {selected && <Check size={14} aria-hidden="true" />}
                  </Chip>
                );
              })}
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setDialog(null)}>
                إلغاء
              </Button>
              <Button type="submit" variant="primary" size="sm">
                حفظ اللغات
              </Button>
            </div>
          </form>
        </Dialog>
      )}

      {dialog?.type === "social" && (
        <Dialog title="روابط التواصل" onClose={() => setDialog(null)} wide>
          <form onSubmit={submitSocialLinks} className="space-y-4">
            {dialog.links.map((link, index) => (
              <div
                key={`social-${index}`}
                className="grid items-end gap-3 rounded-xl border border-neutral-200 p-3 sm:grid-cols-[minmax(8rem,0.6fr)_1fr_auto]"
              >
                <Input id={`social-platform-${index}`}>
                  <Input.Label>المنصة</Input.Label>
                  <select
                    value={link.platform}
                    onChange={(event) =>
                      setDialog((current) => ({
                        ...current,
                        links: current.links.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, platform: event.target.value }
                            : item,
                        ),
                      }))
                    }
                    className="h-12 w-full rounded-xl border-[1.5px] border-[#d9cfe6] bg-surface px-3 text-base text-text-main focus:border-primary-600 focus:outline-none"
                  >
                    {SOCIAL_PLATFORMS.map((platform) => (
                      <option key={platform} value={platform}>
                        {platform}
                      </option>
                    ))}
                  </select>
                </Input>
                <FormField
                  id={`social-url-${index}`}
                  label="الرابط"
                  type="url"
                  value={link.url}
                  onChange={(event) =>
                    setDialog((current) => ({
                      ...current,
                      links: current.links.map((item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, url: event.target.value }
                          : item,
                      ),
                    }))
                  }
                  placeholder="https://"
                />
                <Button
                  type="button"
                  variant="ghostSoft"
                  size="icon"
                  aria-label="حذف الرابط"
                  onClick={() =>
                    setDialog((current) => ({
                      ...current,
                      links: current.links.filter((_, itemIndex) => itemIndex !== index),
                    }))
                  }
                  className="h-11 w-11 text-error"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setDialog((current) => ({
                  ...current,
                  links: [...current.links, { platform: "Website", url: "" }],
                }))
              }
            >
              <Plus size={15} aria-hidden="true" />
              إضافة رابط
            </Button>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setDialog(null)}>
                إلغاء
              </Button>
              <Button type="submit" variant="primary" size="sm">
                حفظ الروابط
              </Button>
            </div>
          </form>
        </Dialog>
      )}
    </main>
  );
}
