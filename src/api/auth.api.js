import { apiClient } from "./apiClient";

function buildRegisterFormData(state) {
  const fd = new FormData();

  // 1. الحقول النصية والرقمية الأساسية
  fd.append("FullName", state.FullName.trim());
  fd.append("PhoneNumber", state.PhoneNumber.trim());
  fd.append("Password", state.Password);
  fd.append("GovernorateId", String(Number(state.GovernorateId)));

  // 2. الصورة الشخصية (اختيارية - اسم الحقل مطابق لـ FileInterceptor('ProfileImage'))
  if (state.ProfileImage instanceof File) {
    fd.append("ProfileImage", state.ProfileImage);
  }

  // 3. الحقول الاختيارية النصية
  if (state.Bio?.trim()) fd.append("Bio", state.Bio.trim());
  if (state.Address?.trim()) fd.append("Address", state.Address.trim());

  // 4. المهارات المطلوبة للتعلم (إلزامية - JSON string)
  const seekPayload = state.SeekSkills.map((s) => ({
    SkillId: Number(s.SkillId),
    ExperienceLevel: Number(s.ExperienceLevel),
  }));
  fd.append("SeekSkills", JSON.stringify(seekPayload));

  // 5. المهارات المعروضة للتدريس (اختيارية - JSON string)
  if (state.OfferSkills?.length > 0) {
    const offerPayload = state.OfferSkills.map((s) => ({
      SkillId: Number(s.SkillId),
      ExperienceLevel: Number(s.ExperienceLevel),
      HourlyRate: Number(s.HourlyRate),
    }));
    fd.append("OfferSkills", JSON.stringify(offerPayload));
  }

  // 6. اللغات (اختيارية - JSON string لمصفوفة أرقام)
  if (state.LanguageIds?.length > 0) {
    fd.append("LanguageIds", JSON.stringify(state.LanguageIds.map(Number)));
  }

  // 7. روابط التواصل (اختيارية - JSON string لكائنات { Platform, Url })
  if (state.SocialLinks?.length > 0) {
    fd.append("SocialLinks", JSON.stringify(state.SocialLinks));
  }

  return fd;
}

export const loginRequest = (data) =>
  apiClient("/auth/login", { method: "POST", body: data });

export const registerRequest = (formState) => {
  const formData = buildRegisterFormData(formState);
  return apiClient("/auth/register", { method: "POST", body: formData });
};
