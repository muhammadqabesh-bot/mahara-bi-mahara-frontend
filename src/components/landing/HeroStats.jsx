import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import TeachersIcon from "../../assets/icons/chalkboard-teacher.svg";
import SkillsIcon from "../../assets/icons/head.png";
import LocationIcon from "../../assets/icons/basil_location-outline.png";

const metrics = [
  {
    value: "+5000",
    label: "teachers",
    icon: TeachersIcon,
  },
  {
    value: "+500",
    label: "skills",
    icon: SkillsIcon,
  },
  {
    value: "14",
    label: "governorates",
    icon: LocationIcon,
  },
];

export default function HeroStats() {
  const { t } = useTranslation();

  return (
    <div className="absolute inset-x-3 bottom-3 z-20 grid grid-cols-3 gap-2 sm:inset-x-4 sm:bottom-5 sm:gap-3">
      {metrics.map(({ value, label, icon }) => (
        <Card
          key={label}
          variant="stat"
          className="flex min-w-0 items-center justify-between gap-2"
        >
          {icon && (
            <img src={icon} alt="" className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" />
          )}
          <div className="text-center">
            <p className="text-sm font-extrabold leading-4 text-primary-600 sm:text-base">
              {value}
            </p>
            <p className="mt-1 whitespace-nowrap text-[9px] leading-3 text-neutral-500 sm:text-[12px]">
              {t(`hero.${label}`)}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}
