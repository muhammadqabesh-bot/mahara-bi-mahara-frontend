import {
  BookOpen,
  Camera,
  Code2,
  FileSpreadsheet,
  Languages,
  Megaphone,
  Palette,
  Video,
  Mic,
} from "lucide-react";

const skillIconMappings = [
  {
    keywords: ["التسويق الرقمي", "تسويق", "marketing"],
    icon: Megaphone,
  },
  {
    keywords: ["جداول", "إكسل", "اكسل", "إدارة", "ادارة", "spreadsheet", "excel"],
    icon: FileSpreadsheet,
  },
  {
    keywords: ["تصوير", "photography", "camera"],
    icon: Camera,
  },
  {
    keywords: ["مونتاج", "فيديو", "video", "editing"],
    icon: Video,
  },
  {
    keywords: ["تعليق صوتي", "تعليق", "صوت", "voice over", "voiceover", "mic"],
    icon: Mic,
  },
  {
    keywords: ["لغة", "لغات", "إنكليزي", "إنجليزي", "عربي", "محادثة", "language", "english", "arabic"],
    icon: Languages,
  },
  {
    keywords: ["برمجة", "جافاسكريبت", "بايثون", "ويب", "javascript", "python", "programming", "web"],
    icon: Code2,
  },
  {
    keywords: ["تصميم", "غرافيك", "موشن", "واجهة", "فوتوشوب", "رسم", "design", "graphic", "motion", "photoshop"],
    icon: Palette,
  },
];

export function getSkillIcon(skillName = "") {
  const normalizedName = String(skillName).trim().toLowerCase();
  const match = skillIconMappings.find(({ keywords }) =>
    keywords.some((keyword) => normalizedName.includes(keyword)),
  );

  return match?.icon ?? BookOpen;
}

export default getSkillIcon;
