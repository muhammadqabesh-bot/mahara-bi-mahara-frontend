import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import Button from "../ui/Button";

export default function HeroContent() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-start text-right">
      <span className="rounded-full border border-accent-500 px-5 py-1 text-xs font-bold text-primary-800 sm:text-sm">
        {t("hero.eyebrow")}
      </span>

      <h1
        id="landing-hero-heading"
        className="mt-4 text-4xl font-extrabold leading-[1.2] text-primary-600 sm:text-5xl lg:text-[clamp(3.5rem,4.2vw,4.5rem)]"
      >
        {t("hero.title")}
        <span className="block text-accent-500">{t("hero.highlight")}</span>
      </h1>

      <p className="mt-5 max-w-2xl text-sm leading-7 text-neutral-500 sm:text-base lg:text-lg lg:leading-8">
        {t("hero.description")}
      </p>

      <div className="mt-7 flex w-full max-w-2xl flex-col gap-3 sm:flex-row lg:mt-8">
        <Button
          variant="primary"
          size="hero"
          className="leading-5 sm:flex-1"
          onClick={() => navigate("/register")}
        >
          <Button.Text>{t("hero.startNowWithBonus")}</Button.Text>
        </Button>
        <Button
          variant="outline"
          size="hero"
          className="leading-5 sm:flex-1"
          onClick={() => navigate("/explore")}
        >
          <Button.Text>{t("hero.exploreSkills")}</Button.Text>
        </Button>
      </div>
    </div>
  );
}
