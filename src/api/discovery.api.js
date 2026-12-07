import { getDirectoryData } from "./teachers.api";

export async function getSkills(signal) {
  const response = await getDirectoryData("/skills?limit=100", signal);
  const skills = Array.isArray(response)
    ? response
    : Array.isArray(response?.items)
      ? response.items
      : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.data?.items)
          ? response.data.items
          : null;
  if (!skills) {
    throw new Error("استجابة قائمة المهارات غير صالحة");
  }
  return skills.map((skill) => {
    const id = Number(skill?.id ?? skill?.Id ?? skill?.skillId ?? skill?.SkillId);
    const name =
      skill?.name ??
      skill?.Name ??
      skill?.skillName ??
      skill?.SkillName;
    if (!Number.isInteger(id) || id < 1 || typeof name !== "string" || !name.trim()) {
      throw new Error("تحتوي قائمة المهارات على عنصر غير صالح");
    }
    return { ...skill, id, name: name.trim() };
  });
}

export async function getGovernorates(signal) {
  const governorates = await getDirectoryData("/governorates", signal);
  if (!Array.isArray(governorates)) {
    throw new Error("استجابة قائمة المحافظات غير صالحة");
  }
  return governorates;
}
