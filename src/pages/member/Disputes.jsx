import { ArrowLeftRight, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Disputes() {
  const { t, i18n } = useTranslation();

  return (
    <main
      dir={i18n.dir()}
      className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <section className="rounded-3xl border border-neutral-100 bg-white px-6 py-12 text-center shadow-sm sm:px-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-700">
          <ShieldAlert size={25} aria-hidden="true" />
        </span>
        <h2 className="mb-0 mt-5 text-xl font-extrabold text-primary-900">
          {t("disputes.title")}
        </h2>
        <p className="mx-auto mb-0 mt-2 max-w-lg text-sm leading-6 text-neutral-600">
          {t("disputes.description")}
        </p>
        <Link
          to="/bookings"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary-700 px-5 text-sm font-bold text-white transition-colors hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
        >
          <ArrowLeftRight size={16} aria-hidden="true" />
          {t("disputes.viewLessons")}
        </Link>
      </section>
    </main>
  );
}
