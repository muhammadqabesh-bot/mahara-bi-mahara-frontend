import { useState } from "react";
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

          <Button.Root
            variant="ghost"
            size="sm"
            aria-label={t(menuOpen ? "closeMenu" : "openMenu")}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
            className="!h-10 !w-10 !min-w-0 !p-0 text-secondary hover:!bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Button.Icon>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </Button.Icon>
          </Button.Root>
        </nav>

        <div
          id="public-mobile-menu"
          className={`${menuOpen ? "block" : "hidden"} border-t border-border bg-bg px-5 pb-5 pt-3 sm:px-8 md:hidden`}
        >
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
            <div className="mt-3 flex items-center gap-4 border-t border-border pt-4">
              <Link
                to="/login"
                className="text-sm font-semibold text-text-secondary"
                onClick={closeMenu}
              >
                {t("login")}
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-hover"
                onClick={closeMenu}
              >
                {t("register")}
              </Link>
            </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
