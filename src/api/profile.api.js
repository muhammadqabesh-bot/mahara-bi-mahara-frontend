import { getToken, getUser, setUser } from "../utils/storage";
import { SkillType } from "../constants/enums";
import { translateServerMessage } from "../utils/translateServerMessage";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const PROFILE_ENDPOINT = "/auth/me";
export const PROFILE_UPDATE_ENDPOINT = "/users/me";
export const USER_SKILLS_ENDPOINT = "/user-skills";
export const SKILL_REQUESTS_ENDPOINT = "/skill-requests";
export const PROFILE_QUERY_KEY = ["profile", "me"];
export const PROFILE_STORAGE_KEY = "profile:mock";

export const PROFILE_GOVERNORATES = [
  { id: 1, name: "دمشق" },
  { id: 2, name: "حلب" },
  { id: 3, name: "حمص" },
  { id: 4, name: "حماة" },
  { id: 5, name: "اللاذقية" },
  { id: 6, name: "طرطوس" },
];

export const PROFILE_LANGUAGES = [
  { id: 1, code: "ar", name: "العربية" },
  { id: 2, code: "en", name: "الإنجليزية" },
  { id: 3, code: "fr", name: "الفرنسية" },
];

export const MOCK_PROFILE_DATA = {
  id: 1,
  fullName: "ليان الخطيب",
  phoneNumber: "0933555123",
  profileImage: "",
  isVerified: false,
  teachingHours: 32,
  requiredTeachingHours: 50,
  governorate: "دمشق",
  address: "المزة، شارع الجلاء",
  bio: "أحب مشاركة المعرفة ومساعدة الآخرين على تطوير مهاراتهم. أؤمن أن أفضل طريقة للتعلم هي التجربة والممارسة بخطوات واضحة.",
  averageRating: 4.8,
  reviewCount: 15,
  offerSkills: [
    {
      id: 101,
      skillId: 3,
      skillName: "Python",
      experienceLevel: 3,
      hourlyRate: 40000,
    },
    {
      id: 102,
      skillId: 5,
      skillName: "التصميم الجرافيكي",
      experienceLevel: 2,
      hourlyRate: 35000,
    },
  ],
  seekSkills: [
    {
      id: 201,
      skillId: 4,
      skillName: "JavaScript",
      experienceLevel: 2,
    },
    {
      id: 202,
      skillId: 6,
      skillName: "التصوير الفوتوغرافي",
      experienceLevel: 1,
    },
  ],
  languages: [1, 2],
  socialLinks: [
    { platform: "LinkedIn", url: "https://www.linkedin.com/" },
    { platform: "GitHub", url: "https://github.com/" },
  ],
  badges: [
    {
      id: 1,
      name: "خبير المجتمع",
      description: "مساهم نشط يشارك خبراته ويدعم مجتمع التعلّم.",
      earned: true,
    },
    {
      id: 2,
      name: "الحساب الموثّق",
      description: "تُمنح بعد استيفاء متطلبات التوثيق.",
      earned: false,
    },
    {
      id: 3,
      name: "معلّم متميز",
      description: "تقدير للمدرّسين أصحاب التقييمات العالية.",
      earned: false,
    },
  ],
  reviews: [
    {
      id: 1,
      reviewerName: "نور الحسن",
      rating: 5,
      date: "2026-11-18T10:00:00.000Z",
      comment: "شرح واضح وخطوات عملية. أنجزت أول مشروع Python معي بكل ثقة.",
    },
    {
      id: 2,
      reviewerName: "محمد العلي",
      rating: 4,
      date: "2026-10-29T10:00:00.000Z",
      comment: "متعاونة جداً وتشرح الأفكار المعقدة بطريقة بسيطة.",
    },
  ],
  warnings: [],
  skillRequests: [
    {
      id: 1,
      name: "تحليل البيانات",
      status: "Pending",
      createdAt: "2026-11-20T10:00:00.000Z",
    },
    {
      id: 2,
      name: "الرسم الرقمي",
      status: "Approved",
      createdAt: "2026-10-12T10:00:00.000Z",
    },
  ],
};

async function request(path, { method = "GET", body, signal } = {}) {
  const token = getToken();
  const isFormData = body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      "ngrok-skip-browser-warning": "true",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body && !isFormData ? { "Content-Type": "application/json" } : {}),
    },
    body: body
      ? isFormData
        ? body
        : JSON.stringify(body)
      : undefined,
    signal,
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(" - ")
      : data?.message || `تعذر تنفيذ الطلب (${response.status})`;
    throw new Error(translateServerMessage(message, true));
  }

  return data;
}

function firstDefined(...values) {
  return values.find((value) => value !== undefined && value !== null);
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function toBoolean(value) {
  if (typeof value === "string") {
    return value.toLowerCase() === "true" || value === "1";
  }
  return Boolean(value);
}

function normalizeSkill(skill, fallbackId) {
  const skillType = firstDefined(
    skill?.skillType,
    skill?.SkillType,
    skill?.type,
    skill?.Type,
    "",
  );
  const skillId = firstDefined(
    skill?.skillId,
    skill?.SkillId,
    skill?.skill?.id,
    skill?.Skill?.Id,
  );
  const typeValue = String(skillType).toUpperCase();
  const rawRate =
    skill?.hourlyRate ??
    skill?.pricePerHour ??
    skill?.rate ??
    skill?.price ??
    skill?.cost ??
    skill?.HourlyRate ??
    skill?.PricePerHour ??
    skill?.Rate ??
    skill?.Price ??
    skill?.Cost ??
    skill?.hourly_rate ??
    skill?.skill?.hourlyRate ??
    skill?.skill?.pricePerHour ??
    skill?.skill?.rate ??
    skill?.skill?.price ??
    skill?.skill?.cost ??
    skill?.skill?.HourlyRate ??
    skill?.skill?.PricePerHour ??
    skill?.Skill?.HourlyRate ??
    skill?.Skill?.PricePerHour ??
    null;
  const hourlyRate =
    rawRate !== null &&
    rawRate !== "" &&
    !Number.isNaN(Number(rawRate))
      ? Number(rawRate)
      : rawRate;

  return {
    id: firstDefined(
      skill?.id,
      skill?.Id,
      skill?.userSkillId,
      skill?.UserSkillId,
      `${typeValue || "SKILL"}-${skillId ?? fallbackId}`,
    ),
    skillId,
    skillName: firstDefined(
      skill?.skillName,
      skill?.SkillName,
      skill?.name,
      skill?.Name,
      skill?.skill?.name,
      skill?.Skill?.Name,
      "مهارة",
    ),
    type: skillType,
    experienceLevel: firstDefined(
      skill?.experienceLevel,
      skill?.ExperienceLevel,
      1,
    ),
    hourlyRate,
  };
}

export function normalizeProfile(raw = {}) {
  const user = raw.user || raw.User || raw;
  const offerSource = firstDefined(
    raw.offerSkills,
    raw.OfferSkills,
    raw.teachingSkills,
    raw.TeachingSkills,
    [],
  );
  const seekSource = firstDefined(
    raw.seekSkills,
    raw.SeekSkills,
    raw.learningSkills,
    raw.LearningSkills,
    [],
  );
  const allSkills =
    raw.userSkills || raw.UserSkills || raw.skills || raw.Skills || [];
  const offerSkills = (Array.isArray(offerSource) ? offerSource : []).map(
    (skill, index) => normalizeSkill(skill, `offer-${index}`),
  );
  const seekSkills = (Array.isArray(seekSource) ? seekSource : []).map(
    (skill, index) => normalizeSkill(skill, `seek-${index}`),
  );

  for (const [index, rawSkill] of (Array.isArray(allSkills) ? allSkills : []).entries()) {
    const skill = normalizeSkill(rawSkill, `skill-${index}`);
    const rawType = String(skill.type ?? "").toUpperCase();
    const isOffer =
      rawType === "OFFER" || rawType === String(SkillType.OFFER);
    const isSeek =
      rawType === "SEEK" || rawType === String(SkillType.SEEK);
    if (isOffer && !offerSkills.some((item) => String(item.id) === String(skill.id))) {
      offerSkills.push(skill);
    } else if (isSeek && !seekSkills.some((item) => String(item.id) === String(skill.id))) {
      seekSkills.push(skill);
    }
  }

  const governorateValue = firstDefined(
    raw.governorate,
    raw.Governorate,
    user.governorate,
    user.Governorate,
    "",
  );
  const governorateId =
    governorateValue && typeof governorateValue === "object"
      ? firstDefined(governorateValue?.id, governorateValue?.Id)
      : governorateValue;
  const governorate =
    typeof governorateValue === "object"
      ? firstDefined(governorateValue?.name, governorateValue?.Name, "")
      : PROFILE_GOVERNORATES.find(
            (item) => String(item.id) === String(governorateId),
          )?.name || governorateValue;
  const rawBadges = asArray(firstDefined(raw.badges, raw.Badges, []));
  const explicitVerification = firstDefined(
    raw.isVerified,
    raw.IsVerified,
    user.isVerified,
    user.IsVerified,
  );
  const hasVerificationBadge = rawBadges.some((badge) => {
    const name = String(firstDefined(badge?.name, badge?.Name, "")).toLowerCase();
    return name.includes("verified") || name.includes("موثق");
  });

  return {
    ...MOCK_PROFILE_DATA,
    id: firstDefined(raw.id, raw.Id, user.id, user.Id, MOCK_PROFILE_DATA.id),
    fullName: firstDefined(raw.fullName, raw.FullName, user.fullName, user.FullName, ""),
    phoneNumber: firstDefined(
      raw.phoneNumber,
      raw.PhoneNumber,
      user.phoneNumber,
      user.PhoneNumber,
      "",
    ),
    profileImage: firstDefined(
      raw.profileImage,
      raw.ProfileImage,
      user.profileImage,
      user.ProfileImage,
      "",
    ),
    isVerified:
      explicitVerification === undefined
        ? hasVerificationBadge
        : toBoolean(explicitVerification),
    teachingHours: firstDefined(
      raw.teachingHours,
      raw.TeachingHours,
      raw.totalTeachingHours,
      null,
    ),
    requiredTeachingHours: firstDefined(
      raw.requiredTeachingHours,
      raw.RequiredTeachingHours,
      null,
    ),
    governorateId,
    governorate,
    address: firstDefined(raw.address, raw.Address, user.address, user.Address, ""),
    bio: firstDefined(raw.bio, raw.Bio, user.bio, user.Bio, ""),
    averageRating: firstDefined(raw.averageRating, raw.AverageRating, null),
    reviewCount: firstDefined(
      raw.reviewCount,
      raw.ReviewCount,
      raw.reviewsCount,
      null,
    ),
    offerSkills,
    seekSkills,
    languages: asArray(firstDefined(raw.languages, raw.Languages, [])),
    socialLinks: asArray(firstDefined(raw.socialLinks, raw.SocialLinks, [])).map(
      (link) => ({
        ...link,
        platform: firstDefined(link?.platform, link?.Platform, ""),
        url: firstDefined(link?.url, link?.Url, ""),
      }),
    ),
    badges: rawBadges.map((badge) => ({
      ...badge,
      id: firstDefined(badge?.id, badge?.Id),
      name: firstDefined(badge?.name, badge?.Name, ""),
      description: firstDefined(badge?.description, badge?.Description, ""),
      iconUrl: firstDefined(badge?.iconUrl, badge?.IconUrl, ""),
      earned: true,
    })),
    reviews: asArray(firstDefined(raw.reviews, raw.Reviews, [])),
    warnings: asArray(firstDefined(raw.warnings, raw.Warnings, [])),
    skillRequests: asArray(
      firstDefined(raw.skillRequests, raw.SkillRequests, []),
    ),
  };
}

export async function getMyProfile(signal) {
  const data = await request(PROFILE_ENDPOINT, { signal });
  return normalizeProfile(data?.data ?? data);
}

export function readMockProfile() {
  const user = getUser();
  const userKey =
    user?.Id ?? user?.id ?? user?.UserId ?? getToken() ?? "current";
  const storageKey = `${PROFILE_STORAGE_KEY}:${userKey}`;
  try {
    const savedProfile = localStorage.getItem(storageKey);
    if (savedProfile) return normalizeProfile(JSON.parse(savedProfile));
  } catch {
    localStorage.removeItem(storageKey);
  }

  const profile = normalizeProfile({
    ...MOCK_PROFILE_DATA,
    fullName: firstDefined(user?.FullName, user?.fullName, MOCK_PROFILE_DATA.fullName),
    phoneNumber: firstDefined(
      user?.PhoneNumber,
      user?.phoneNumber,
      MOCK_PROFILE_DATA.phoneNumber,
    ),
    profileImage: firstDefined(
      user?.ProfileImage,
      user?.profileImage,
      MOCK_PROFILE_DATA.profileImage,
    ),
  });
  return profile;
}

export function saveMockProfile(profile) {
  const currentUser = getUser();
  const userKey =
    currentUser?.Id ??
    currentUser?.id ??
    currentUser?.UserId ??
    getToken() ??
    "current";
  localStorage.setItem(
    `${PROFILE_STORAGE_KEY}:${userKey}`,
    JSON.stringify(profile),
  );
  if (currentUser) {
    setUser({
      ...currentUser,
      FullName: profile.fullName,
      ProfileImage: profile.profileImage,
      PhoneNumber: profile.phoneNumber,
    });
  }
}

export async function updateMyProfile(profile) {
  const body = new FormData();
  const fields = {
    fullName: "FullName",
    bio: "Bio",
    governorate: "Governorate",
    address: "Address",
    phoneNumber: "PhoneNumber",
  };
  Object.entries(fields).forEach(([key, fieldName]) => {
    if (profile[key] !== undefined) body.append(fieldName, profile[key] ?? "");
  });
  if (profile.imageFile instanceof File) {
    body.append("ProfileImage", profile.imageFile);
  }
  if (Array.isArray(profile.languages)) {
    body.append("LanguageIds", JSON.stringify(profile.languages.map(Number)));
  }
  if (Array.isArray(profile.socialLinks)) {
    body.append("SocialLinks", JSON.stringify(profile.socialLinks));
  }
  return request(PROFILE_UPDATE_ENDPOINT, { method: "PATCH", body });
}

export async function addUserSkill(skill) {
  return request(USER_SKILLS_ENDPOINT, {
    method: "POST",
    body: {
      SkillId: Number(skill.skillId),
      Type: skill.type,
      ExperienceLevel: Number(skill.experienceLevel),
      ...(skill.type === "OFFER" ? { HourlyRate: Number(skill.hourlyRate) } : {}),
    },
  });
}

export async function createProfileSkillRequest(name) {
  return request(SKILL_REQUESTS_ENDPOINT, {
    method: "POST",
    body: { name: name.trim() },
  });
}
