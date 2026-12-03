import { getDirectoryData } from "./teachers.api";

export async function getSkills(signal) {
  const skills = await getDirectoryData("/skills", signal);
  if (!Array.isArray(skills)) {
    throw new Error("استجابة قائمة المهارات غير صالحة");
  }
  return skills;
}

export async function getGovernorates(signal) {
  const governorates = await getDirectoryData("/governorates", signal);
  if (!Array.isArray(governorates)) {
    throw new Error("استجابة قائمة المحافظات غير صالحة");
  }
  return governorates;
}
