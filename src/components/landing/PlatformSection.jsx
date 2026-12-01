import { useTranslation } from "react-i18next";
import {
  BrainCircuit,
  Check,
  Clock3,
  Search,
  Star,
  WalletCards,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const featureIcons = [BrainCircuit, WalletCards, Check, Clock3];
const teacherColors = [
  "bg-[#ded7fb]",
  "bg-[#cbbafa]",
  "bg-[#d4e4fa]",
  "bg-[#f8dfbf]",
];

const sectionVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function PlatformSection() {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const direction = i18n.dir(i18n.language);
  const features = t("platformSection.features", { returnObjects: true });
  const categories = t("platformSection.categories", { returnObjects: true });
  const teachers = t("platformSection.teachers", { returnObjects: true });

  return (
    <section
      id="features"
      aria-labelledby="platform-section-title"
      className="scroll-mt-24 border-y border-[#eee9f5] bg-white"
    >
      <motion.div
        dir={direction}
        initial={shouldReduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={shouldReduceMotion ? undefined : sectionVariants}
        className="mx-auto grid max-w-[1440px] grid-cols-1 items-start gap-10 px-5 py-10 sm:px-8 sm:py-12 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:py-14"
      >
        <div className="min-w-0 text-right">
          <motion.h2
            id="platform-section-title"
            variants={shouldReduceMotion ? undefined : itemVariants}
            className="text-xl font-extrabold leading-tight text-primary-600 sm:text-2xl"
          >
            {t("platformSection.title")}
          </motion.h2>
          <motion.p
            variants={shouldReduceMotion ? undefined : itemVariants}
            className="mt-2 text-sm leading-6 text-neutral-500"
          >
            {t("platformSection.description")}
          </motion.p>

          <motion.ul
            variants={shouldReduceMotion ? undefined : sectionVariants}
            className="mt-9 grid grid-cols-2 items-start gap-x-6 gap-y-7 sm:grid-cols-4 sm:gap-4"
          >
            {features.map((feature, index) => {
              const Icon = featureIcons[index];

              return (
                <motion.li
                  key={feature.title}
                  variants={shouldReduceMotion ? undefined : itemVariants}
                  className="flex flex-col items-center text-center"
                >
                  {Icon && (
                    <Icon
                      size={22}
                      strokeWidth={1.7}
                      className="text-primary-600"
                      aria-hidden="true"
                    />
                  )}
                  <span className="mt-2 text-xs font-extrabold text-ink">
                    {feature.title}
                  </span>
                  <span className="mt-1 text-[11px] leading-4 text-neutral-500">
                    {feature.description}
                  </span>
                </motion.li>
              );
            })}
          </motion.ul>
        </div>

        <div
          dir="ltr"
          className="grid min-w-0 grid-cols-1 content-start gap-4 md:grid-cols-[minmax(0,1fr)_128px] md:gap-4"
        >
          <div
            role="search"
            aria-label={t("platformSection.searchPlaceholder")}
            className="relative block h-11 rounded-xl border border-[#e7e0f6] bg-[#f7f4ff] md:col-span-2"
          >
            <span className="sr-only">{t("platformSection.searchPlaceholder")}</span>
            <Search
              size={14}
              aria-hidden="true"
              className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-neutral-500 ${
                direction === "rtl" ? "right-3" : "left-3"
              }`}
            />
            <span
              className={`flex h-full items-center text-sm text-neutral-400 ${
                direction === "rtl" ? "pr-9 pl-3 text-right" : "pl-9 pr-3 text-left"
              }`}
            >
              {t("platformSection.searchPlaceholder")}
            </span>
          </div>

          <aside dir={direction} className="md:col-start-2 md:row-start-2">
            <h3 className="mb-2 rounded-lg bg-[#eee8ff] px-3 py-2 text-center text-xs font-extrabold text-primary-800">
              {t("platformSection.categoriesTitle")}
            </h3>
            <ul className="grid grid-cols-2 content-start gap-x-3 gap-y-2.5 text-center text-xs leading-5 text-neutral-500 md:grid-cols-1">
              {categories.map((category) => (
                <li key={category}>{category}</li>
              ))}
            </ul>
          </aside>

          <motion.ul
            dir="ltr"
            variants={shouldReduceMotion ? undefined : sectionVariants}
            className="flex min-w-0 flex-col gap-3 md:col-start-1 md:row-start-2"
            aria-live="polite"
          >
            {teachers.map((teacher, index) => (
                <motion.li
                  key={teacher.title}
                  dir={direction}
                  variants={shouldReduceMotion ? undefined : itemVariants}
                  whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                  className="flex min-h-[82px] items-center gap-4 rounded-xl border border-[#eee8ff] bg-[#fbfaff] p-3.5 text-start transition-colors hover:border-primary-200 sm:p-4"
                >
                  <span
                    aria-hidden="true"
                    className={`h-[58px] w-[76px] shrink-0 rounded-lg ${teacherColors[index % teacherColors.length]}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-extrabold text-ink">
                      {teacher.title}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-neutral-500">
                      <span>{teacher.name}</span>
                      <span aria-hidden="true">·</span>
                      <Star
                        size={10}
                        className="fill-accent-500 text-accent-500"
                        aria-hidden="true"
                      />
                      <span>{teacher.rating}</span>
                      <span aria-hidden="true">·</span>
                      <span>{teacher.price}</span>
                    </span>
                  </span>
                  <span className="shrink-0 rounded-lg bg-[#eee8ff] px-3 py-2 text-[10px] font-extrabold text-primary-800">
                    {t("platformSection.book")}
                  </span>
                </motion.li>
            ))}
          </motion.ul>
        </div>
      </motion.div>
    </section>
  );
}
