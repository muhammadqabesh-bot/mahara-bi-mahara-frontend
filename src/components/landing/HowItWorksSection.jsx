import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";

const sectionVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, staggerChildren: 0.14 },
  },
};

const stepVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

export default function HowItWorksSection() {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const steps = t("howItWorksSection.steps", { returnObjects: true });

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="scroll-mt-24 bg-white"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
        <motion.div
          dir={i18n.dir(i18n.language)}
          initial={shouldReduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={shouldReduceMotion ? undefined : sectionVariants}
          className="text-right"
        >
          <h2
            id="how-it-works-title"
            className="text-xl font-extrabold leading-tight text-primary-600 sm:text-2xl"
          >
            {t("howItWorksSection.title")}{" "}
            <span className="text-primary-600">
              {t("howItWorksSection.highlight")}
            </span>
          </h2>

          <div className="relative mt-8">
            <motion.span
              aria-hidden="true"
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              whileInView={shouldReduceMotion ? undefined : { opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: 0.15, ease: "easeOut" }}
              className={`absolute top-7 bottom-7 w-px bg-accent-500/60 ${
                i18n.dir(i18n.language) === "rtl"
                  ? "right-[27px]"
                  : "left-[27px]"
              } md:right-[12%] md:top-[27px] md:bottom-auto md:left-[12%] md:h-px md:w-auto`}
            />

            <ul
              dir={i18n.dir(i18n.language)}
              className="relative flex flex-col gap-7 md:flex-row md:gap-0"
            >
              {steps.map((step, index) => (
                <motion.li
                  key={step.title}
                  variants={shouldReduceMotion ? undefined : stepVariants}
                  dir={i18n.dir(i18n.language)}
                  className="relative z-10 flex items-start gap-4 text-start md:flex-1 md:flex-col md:items-center md:gap-2.5 md:px-3 md:text-center"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-accent-500 bg-primary-600 text-base font-extrabold text-white shadow-[0_0_0_6px_white]"
                  >
                    {index + 1}
                  </span>
                  <span className="pt-1 md:pt-0">
                    <span className="block text-base font-extrabold text-ink">
                      {step.title}
                    </span>
                    <span className="mt-1.5 block max-w-xs text-sm leading-6 text-neutral-500 md:mx-auto md:max-w-[12rem]">
                      {step.description}
                    </span>
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
