import { useTranslation } from "react-i18next";
import Person from "../../assets/personLanding.png";
import Clock from "../../assets/icons/ClockLanding.png";
import Wallet from "../../assets/icons/WalletLanding.png";
import HeroStats from "./HeroStats";

const skillLabels = [
  { key: "architect", className: "left-[26%] top-[20%]" },
  { key: "teacher", className: "left-[62%] top-[20%]" },
  { key: "designer", className: "left-[69%] top-[33%]" },
  { key: "painter", className: "left-[21%] top-[36%]" },
  { key: "calligrapher", className: "left-[15%] top-[49%]" },
  { key: "programmer", className: "left-[85%] top-[63%]" },
  { key: "MaintenanceTechnician", className: "left-[77%] top-[50%]" }
];

export default function HeroArtwork() {
  const { t } = useTranslation();

  return (
    <div className="relative min-h-[310px] overflow-hidden rounded-[30px] bg-[#eee8ff] sm:min-h-[360px] md:min-h-[400px] lg:aspect-[1.29] lg:min-h-0">
      <span className="absolute right-[5%] top-[5%] z-20 rounded-full bg-primary-500 px-5 py-2 text-[10px] font-bold text-white sm:text-xs">
        {t("hero.verifiedAccount")}
      </span>

      {skillLabels.map(({ key, className }) => (
        <span
          key={key}
          className={`absolute z-20 rounded px-1 py-0.5 text-[9px] font-bold leading-tight text-primary-800 sm:bg-transparent sm:px-0 sm:py-0 sm:text-sm ${className}`}
        >
          {t(`hero.skillsList.${key}`)}
        </span>
      ))}

      <img
        src={Clock}
        alt={t("hero.clockAlt")}
        className="absolute right-[5%] top-[19%] z-10 h-14 w-14 object-contain sm:h-[72px] sm:w-[72px]"
      />

      <div className="absolute bottom-[23%] left-[6%] z-10 h-[68px] w-[68px] -rotate-6 sm:h-[76px] sm:w-[76px]">
        <img
          src={Wallet}
          alt={t("hero.walletAlt")}
          className="h-full w-full object-contain"
        />
      </div>

      <img
        src={Person}
        alt={t("hero.personAlt")}
        className="absolute bottom-0 left-1/2 z-10 h-[94%] w-[67%] -translate-x-1/2 object-contain object-bottom"
      />

      <HeroStats />
    </div>
  );
}
