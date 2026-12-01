import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Menu, X } from "lucide-react";
import Button from "../ui/Button";

const navigation = [
  { label: "howItWorks", href: "#how-it-works" },
  { label: "trainers", href: "#trainers" },
  { label: "packages", href: "#packages" },
  { label: "about", href: "#about" },
];

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useTranslation();

  const closeMenu = () => setMenuOpen(false);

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
    <div className="min-h-screen">
      <header className="border-b border-border bg-bg text-text-main">
        <nav
          aria-label={t("mainNavigation")}
          className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-6 px-5 py-3 sm:px-8"
        >
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight text-secondary sm:text-xl"
            onClick={closeMenu}
          >
            <svg
              aria-hidden="true"
              className="h-8 w-8 text-primary"
              viewBox="0 0 32 32"
              fill="none"
            >
              <path
                d="M5 10.5A5.5 5.5 0 0 1 10.5 5h4A5.5 5.5 0 0 1 20 10.5V12h-5v-1.5a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 0-.5.5v4H5v-4Z"
                fill="currentColor"
              />
              <path
                d="M27 21.5a5.5 5.5 0 0 1-5.5 5.5h-4a5.5 5.5 0 0 1-5.5-5.5V20h5v1.5a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5v-4h5v4Z"
                fill="currentColor"
              />
              <circle cx="23.5" cy="12.5" r="3.5" fill="currentColor" />
              <circle cx="8.5" cy="19.5" r="3.5" fill="currentColor" />
            </svg>
            <span>{t("app_name")}</span>
          </Link>

          <ul className="hidden items-center gap-7 text-sm font-semibold text-text-secondary md:flex lg:gap-9">
            {navigation.map(({ label, href }) => (
              <li key={label}>
                <a
                  className="transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  href={href}
                >
                  {t(label)}
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden shrink-0 items-center gap-5 md:flex">
            <Link
              to="/login"
              className="text-sm font-semibold text-text-secondary transition-colors hover:text-primary"
            >
              {t("login")}
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {t("register")}
            </Link>
          </div>

          <Button
            variant="ghostSoft"
            size="icon"
            aria-label={t(menuOpen ? "closeMenu" : "openMenu")}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
            className="text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Button.Icon>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </Button.Icon>
          </Button>
        </nav>

        <div
          className={`fixed inset-0 z-50 md:hidden ${menuOpen ? "visible" : "invisible pointer-events-none"}`}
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
            id="public-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t("mainNavigation")}
            className={`absolute inset-y-0 right-0 flex w-[min(20rem,85vw)] flex-col bg-bg p-5 shadow-2xl transition-transform duration-300 ease-out ${menuOpen ? "translate-x-0" : "translate-x-full"}`}
          >
            <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
              <span className="text-lg font-bold text-secondary">
                {t("mainNavigation")}
              </span>
              <Button
                variant="ghostSoft"
                size="icon"
                aria-label={t("closeMenu")}
                className="text-secondary"
                onClick={closeMenu}
              >
                <Button.Icon>
                  <X size={22} />
                </Button.Icon>
              </Button>
            </div>
            <ul className="flex flex-col gap-1 text-sm font-semibold text-text-secondary">
              {navigation.map(({ label, href }) => (
                <li key={label}>
                  <a
                    className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-primary-soft hover:text-primary"
                    href={href}
                    onClick={closeMenu}
                  >
                    {t(label)}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-4 border-t border-border pt-5">
              <Link
                to="/login"
                className="rounded-xl border border-border px-4 py-2.5 text-center text-sm font-semibold text-text-secondary"
                onClick={closeMenu}
              >
                {t("login")}
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-primary px-4 py-2.5 text-center text-sm font-bold text-white transition-colors hover:bg-primary-hover"
                onClick={closeMenu}
              >
                {t("register")}
              </Link>
            </div>
          </aside>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
