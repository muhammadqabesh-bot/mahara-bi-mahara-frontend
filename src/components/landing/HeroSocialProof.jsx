import { useTranslation } from "react-i18next";
import { Star } from "lucide-react";

const members = [11, 5, 12, 9];

export default function HeroSocialProof() {
  const { t } = useTranslation();

  return (
    <div className="mt-6 flex items-center justify-start gap-2 sm:gap-3 lg:mt-8">
      <div className="flex" aria-hidden="true">
        {members.map((member, index) => (
          <img
            key={member}
            src={`https://i.pravatar.cc/100?img=${member}`}
            alt=""
            className={`h-10 w-10 shrink-0 rounded-full border-2 border-primary-700 object-cover ${
              index > 0 ? "-ms-3" : ""
            }`}
          />
        ))}
      </div>

      <div className="flex min-w-0 flex-col items-start gap-1 text-right">
        <div
          role="img"
          className="flex items-center gap-0.5"
          aria-label={t("hero.ratingAccessible", { rating: "4.5" })}
        >
          <span className="ml-1 text-xs font-bold text-accent-600">4.5</span>
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              key={index}
              size={13}
              className="fill-amber-400 text-amber-400"
              aria-hidden="true"
            />
          ))}
        </div>
        <p className="text-[10px] leading-4 text-neutral-500 sm:text-xs">
          {t("hero.memberCount")}
        </p>
      </div>
    </div>
  );
}
