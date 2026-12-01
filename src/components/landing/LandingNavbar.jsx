import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Menu, X } from "lucide-react";
import Logo from "../../assets/Logo.png";
import Button from "../ui/Button";

const navigation = [
  { label: "howItWorks", href: "#how-it-works", featured: true },
  { label: "features", href: "#features" },
  { label: "faq", href: "#faq" },
];

export default function LandingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("how-it-works");
  const { t } = useTranslation();

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const updateActiveSection = () => {
      const currentSection = navigation
        .map(({ href }) => document.getElementById(href.slice(1)))
        .filter(
          (section) => section && section.getBoundingClientRect().top <= 110,
        )
        .at(-1);

      setActiveSection(currentSection?.id || "how-it-works");
    };

    const updateFromHash = () => {
      const hashTarget = window.location.hash.slice(1);
      if (navigation.some(({ href }) => href.slice(1) === hashTarget)) {
        setActiveSection(hashTarget);
      }
    };

    updateActiveSection();
    updateFromHash();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    window.addEventListener("hashchange", updateFromHash);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
      window.removeEventListener("hashchange", updateFromHash);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="bg-white text-text-main sticky top-0 z-40">
      <nav
        aria-label={t("mainNavigation")}
        className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12"
      >
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 text-sm font-extrabold tracking-tight text-primary-800 sm:text-base"
          onClick={closeMenu}
        >
          <img src={Logo} alt="" className="h-10 w-10 object-contain" />
          <span className="text-[20px]">{t("app_name")}</span>
        </Link>

        <ul className="hidden items-center gap-5 text-base font-bold text-neutral-700 lg:flex lg:gap-7">
          {navigation.map(({ label, href }) => {
            const isActive = activeSection === href.slice(1);

            return (
              <li key={label}>
                <a
                  aria-current={isActive ? "location" : undefined}
                  className={`rounded-full px-3 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-4 ${
                    isActive
                      ? "bg-primary-600 text-white hover:bg-primary-700"
                      : "hover:bg-primary-50 hover:text-primary-600"
                  }`}
                  href={href}
                  onClick={() => setActiveSection(href.slice(1))}
                >
                  {t(label)}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Link
            to="/login"
            className="rounded-xl border border-primary-600 px-4 py-1.5 text-base font-bold text-primary-800 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t("login")}
          </Link>
          <Link
            to="/register"
            className="rounded-xl bg-grad-royal px-4 py-1.5 text-base font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t("register")}
          </Link>
        </div>

        <Button
          variant="ghost"
          size="icon"
          aria-label={t(menuOpen ? "closeMenu" : "openMenu")}
          aria-expanded={menuOpen}
          aria-controls="landing-mobile-menu"
          className="text-primary-800 lg:hidden"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Button.Icon>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </Button.Icon>
        </Button>
      </nav>

      <div
        className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? "visible" : "invisible pointer-events-none"}`}
        aria-hidden={!menuOpen}
      >
        <button
          type="button"
          tabIndex={menuOpen ? 0 : -1}
          aria-label={t("closeMenu")}
          className={`absolute inset-0 h-full w-full bg-neutral-900/40 transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"}`}
          onClick={closeMenu}
        />
        <aside
          id="landing-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={t("mainNavigation")}
          className={`absolute inset-y-0 right-0 flex w-[min(20rem,85vw)] flex-col bg-white p-5 shadow-2xl transition-transform duration-300 ease-out ${menuOpen ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
            <span className="text-lg font-extrabold text-primary-800">
              {t("mainNavigation")}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("closeMenu")}
              className="text-primary-800"
              onClick={closeMenu}
            >
              <Button.Icon>
                <X size={21} />
              </Button.Icon>
            </Button>
          </div>
          <ul className="flex flex-col gap-1 text-base font-bold text-neutral-700">
            {navigation.map(({ label, href }) => {
              const isActive = activeSection === href.slice(1);

              return (
                <li key={label}>
                  <a
                    aria-current={isActive ? "location" : undefined}
                    className={`block rounded-lg px-3 py-2.5 focus-visible:outline-2 focus-visible:outline-primary ${
                      isActive
                        ? "bg-primary-600 text-white hover:bg-primary-700"
                        : "hover:bg-primary-50 hover:text-primary-700"
                    }`}
                    href={href}
                    onClick={() => {
                      setActiveSection(href.slice(1));
                      closeMenu();
                    }}
                  >
                    {t(label)}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-auto flex flex-col gap-3 border-t border-border pt-5">
            <Link
              to="/login"
              className="rounded-xl border border-primary-600 px-4 py-2.5 text-center text-base font-bold text-primary-800 hover:bg-primary-50"
              onClick={closeMenu}
            >
              {t("login")}
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-grad-royal px-4 py-2.5 text-center text-base font-bold text-white hover:opacity-90"
              onClick={closeMenu}
            >
              {t("register")}
            </Link>
          </div>
        </aside>
      </div>
    </header>
  );
}
