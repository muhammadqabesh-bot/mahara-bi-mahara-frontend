import { useTranslation } from "react-i18next";
import Chip from "../ui/Chip";

export default function AudienceSection() {
  const { t } = useTranslation();
  const audiences = t("audienceSection.audiences", { returnObjects: true });

  return (
    <section
      aria-labelledby="audience-section-title"
      className="mx-auto w-full max-w-[1440px] px-5 pb-10 sm:px-8 lg:px-12 lg:pb-14"
    >
      <article className="rounded-[20px] border border-[#e8e2eb] bg-white p-5 shadow-sm sm:px-8 sm:py-6 lg:px-10 lg:py-7">
        <div className="text-right">
          <h2
            id="audience-section-title"
            className="text-xl font-extrabold leading-tight text-primary-600 sm:text-2xl"
          >
            {t("audienceSection.title")}
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-500">
            {t("audienceSection.description")}
          </p>
        </div>

        <ul className="mt-5 flex flex-wrap justify-start gap-2">
          {audiences.map((audience) => (
            <li key={audience}>
              <Chip size="sm" tone="soft">{audience}</Chip>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}
