import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";

const sectionVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function FaqSection() {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const questions = t("faqSection.questions", { returnObjects: true });

  return (
    <section
      id="faq"
      aria-labelledby="faq-section-title"
      className="scroll-mt-24 bg-white pb-8 pt-5 sm:pb-10"
    >
      <motion.div
        dir={i18n.dir(i18n.language)}
        initial={shouldReduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={shouldReduceMotion ? undefined : sectionVariants}
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12"
      >
        <div className="rounded-[20px] border border-[#e9e3ed] bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7">
          <motion.h2
            id="faq-section-title"
            variants={shouldReduceMotion ? undefined : itemVariants}
            className="text-right text-lg font-extrabold leading-tight text-primary-600"
          >
            {t("faqSection.title")}
          </motion.h2>

          <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {questions.map((question) => (
              <motion.li
                key={question.question}
                variants={shouldReduceMotion ? undefined : itemVariants}
                className="rounded-xl border border-[#d8c8e8] bg-[#f0ebf4] px-4 py-3 text-right"
              >
                <h3 className="text-sm font-extrabold leading-5 text-neutral-900">
                  {question.question}
                </h3>
                <p className="mt-1 text-xs leading-5 text-neutral-600">
                  {question.answer}
                </p>
              </motion.li>
            ))}
          </ul>
        </div>

        <motion.div
          variants={shouldReduceMotion ? undefined : itemVariants}
          className="mt-4 flex flex-col gap-5 rounded-[18px] bg-[#70418e] px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-7"
        >
          <div className="text-right">
            <h2 className="text-lg font-extrabold leading-tight sm:text-xl">
              {t("faqSection.ctaTitle")}
            </h2>
            <p className="mt-1 text-xs leading-5 text-white/75">
              {t("faqSection.ctaDescription")}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              to="/register"
              className="rounded-lg bg-white px-4 py-2 text-xs font-bold text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t("faqSection.registerAction")}
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-white/35 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t("faqSection.loginAction")}
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
