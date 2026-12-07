import { useState } from "react";
import {
  Languages,
  Menu,
  Scale,
  X,
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../hooks/useAuth";
import Logo from "../../assets/Logo.png";
import { ADMIN_SECTIONS } from "./adminSections";

export function AdminSidebar({ open, onClose }) {
  const { t, i18n } = useTranslation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const direction = i18n.dir();
  const [logoutError, setLogoutError] = useState(false);

  const signOut = () => {
    try {
      logout();
      onClose();
      navigate("/", { replace: true });
    } catch {
      setLogoutError(true);
    }
  };

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label={t("admin.closeMenu")}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-neutral-950/45 lg:hidden"
        />
      )}
      <aside
        id="admin-sidebar"
        aria-label={t("admin.navigationLabel")}
        dir={direction}
        className={`fixed inset-y-0 z-50 flex w-[min(84vw,18rem)] flex-col bg-primary-900 px-4 py-5 text-white shadow-2xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:w-[17rem] lg:shrink-0 lg:translate-x-0 ${
          direction === "rtl" ? "right-0" : "left-0"
        } ${
          open
            ? "visible translate-x-0"
            : direction === "rtl"
              ? "invisible translate-x-full lg:visible lg:translate-x-0"
              : "invisible -translate-x-full lg:visible lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-2">
          <Link
            to="/admin"
            onClick={onClose}
            className="flex min-w-0 items-center gap-3 rounded-xl text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white">
              <img src={Logo} alt="" className="h-9 w-9 object-contain" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-extrabold">
                {t("admin.brand")}
              </span>
              <span className="mt-0.5 block text-[10px] font-semibold text-white/55">
                {t("admin.console")}
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label={t("admin.closeMenu")}
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white/75 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent-400 lg:hidden"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="my-7 h-px bg-white/10" />
        <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/45">
          {t("admin.sectionsLabel")}
        </p>
        <nav className="flex flex-col gap-1" aria-label={t("admin.navigationLabel")}>
          {ADMIN_SECTIONS.map(({ path, key, icon: Icon }) => (
            <NavLink
              key={path}
              to={`/admin/${path}`}
              onClick={onClose}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-400 ${
                  isActive
                    ? "bg-white text-primary-900 shadow-sm"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">
                {t(`admin.sections.${key}`)}
              </span>
            </NavLink>
          ))}
          <NavLink
            to="/admin/disputes"
            onClick={onClose}
            className={({ isActive }) =>
              `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-400 ${
                isActive
                  ? "bg-white text-primary-900 shadow-sm"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Scale size={18} strokeWidth={1.9} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">
              {i18n.language.startsWith("en") ? "Disputes" : "النزاعات"}
            </span>
          </NavLink>
        </nav>

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.06] p-3">
          <p className="m-0 text-xs font-bold text-white/80">
            {t("admin.adminMode")}
          </p>
          <p className="mb-0 mt-1 text-[10px] leading-5 text-white/50">
            {t("admin.adminModeHint")}
          </p>
          <button
            type="button"
            onClick={signOut}
            className="mt-3 min-h-9 w-full rounded-lg border border-white/15 px-3 text-xs font-bold text-white/85 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent-400"
          >
            {t("admin.logout")}
          </button>
          {logoutError && (
            <p role="alert" className="mb-0 mt-2 text-[10px] text-rose-200">
              {t("admin.logoutError")}
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

export function AdminTopbar({ onOpenMenu, title }) {
  const { t, i18n } = useTranslation();

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-100 bg-white/95 backdrop-blur">
      <div
        className="flex min-h-[4.5rem] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
        dir={i18n.dir()}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label={t("admin.openMenu")}
            aria-controls="admin-sidebar"
            onClick={onOpenMenu}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-neutral-100 text-primary-700 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600 lg:hidden"
          >
            <Menu size={19} aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <p className="mb-0 text-[10px] font-bold text-neutral-400">
              {t("admin.console")}
            </p>
            <h1 className="m-0 truncate text-base font-extrabold text-primary-900 sm:text-lg">
              {title}
            </h1>
          </div>
        </div>
        <button
          type="button"
          aria-label={t("switch_lang")}
          onClick={() =>
            i18n.changeLanguage(i18n.language === "ar" ? "en" : "ar")
          }
          className="inline-flex h-9 items-center gap-2 rounded-full border border-neutral-100 px-3 text-xs font-bold text-primary-700 transition hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <Languages size={16} aria-hidden="true" />
          <span>{t("switch_lang")}</span>
        </button>
      </div>
    </header>
  );
}
