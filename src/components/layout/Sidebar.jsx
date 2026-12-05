import { useState } from "react";
import {
  BookOpenCheck,
  ChevronLeft,
  Compass,
  LayoutDashboard,
  LogOut,
  MessagesSquare,
  Settings,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../hooks/useAuth";
import Logo from "../../assets/Logo.png";

const navigation = [
  { to: "/dashboard", key: "dashboard", icon: LayoutDashboard, end: true },
  { to: "/explore/teachers-and-skills", key: "explore", icon: Compass },
  { to: "/requests", key: "requests", icon: MessagesSquare },
  { to: "/bookings", key: "lessons", icon: BookOpenCheck },
  { to: "/wallet", key: "wallet", icon: Wallet },
];

function getDisplayName(user, fallback) {
  return user?.FullName || user?.fullName || fallback;
}

export default function Sidebar({ open, onClose }) {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState(false);
  const displayName = getDisplayName(user, t("dashboardLayout.userFallback"));
  const profileImage = user?.ProfileImage || user?.profileImage;
  const direction = i18n.dir();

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
          aria-label={t("dashboardLayout.closeMenu")}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-neutral-900/45 lg:hidden"
        />
      )}
      <aside
        id="dashboard-sidebar"
        aria-label={t("dashboardLayout.mainNavigation")}
        dir={direction}
        className={`fixed inset-y-0 z-50 flex w-[min(84vw,18rem)] flex-col border-primary-100 bg-white px-4 py-5 shadow-xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:w-[17rem] lg:shrink-0 lg:translate-x-0 lg:border-e lg:shadow-none ${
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
            to="/dashboard"
            onClick={onClose}
            className="flex min-w-0 items-center gap-3 rounded-xl text-primary-800 focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            <img
              src={Logo}
              alt=""
              className="h-11 w-11 shrink-0 object-contain"
            />
            <span className="truncate text-base font-extrabold">
              {t("dashboardLayout.brand")}
            </span>
          </Link>
          <button
            type="button"
            aria-label={t("dashboardLayout.closeMenu")}
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-neutral-500 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-primary-600 lg:hidden"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <p className="mb-2 mt-9 px-3 text-[11px] font-bold tracking-wide text-neutral-400">
          {t("dashboardLayout.mainNavigation")}
        </p>
        <nav className="flex flex-col gap-1" aria-label={t("dashboardLayout.mainNavigation")}>
          {navigation.map(({ to, key, icon: Icon, end }) => (
            <NavLink
              key={key}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-primary-600 ${
                  isActive
                    ? "bg-primary-700 text-white shadow-sm"
                    : "text-neutral-700 hover:bg-primary-50 hover:text-primary-800"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">
                    {t(`dashboardLayout.navigation.${key}`)}
                  </span>
                  {isActive && (
                    <ChevronLeft
                      size={15}
                      className="opacity-70"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-neutral-100 pt-4">
          <Link
            to="/profile"
            onClick={onClose}
            className="flex min-w-0 items-center gap-3 rounded-xl p-2 text-neutral-800 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt=""
                className="h-10 w-10 shrink-0 rounded-full border border-primary-100 object-cover"
              />
            ) : (
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-100 text-sm font-extrabold text-primary-700">
                {displayName.trim().charAt(0)}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate text-sm font-extrabold">
              {displayName}
            </span>
            <UserRound size={17} className="shrink-0 text-primary-600" aria-hidden="true" />
          </Link>
          <div className="mt-1 grid grid-cols-2 gap-1">
            <Link
              to="/profile"
              onClick={onClose}
              className="flex min-h-9 items-center gap-2 rounded-lg px-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              <UserRound size={15} aria-hidden="true" />
              {t("dashboardLayout.profile")}
            </Link>
            <Link
              to="/account-settings"
              onClick={onClose}
              className="flex min-h-9 items-center gap-2 rounded-lg px-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              <Settings size={15} aria-hidden="true" />
              {t("dashboardLayout.settings")}
            </Link>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="mt-1 flex min-h-10 w-full items-center gap-2 rounded-lg px-2 text-xs font-bold text-error hover:bg-error/5 focus-visible:outline-2 focus-visible:outline-error"
          >
            <LogOut size={15} aria-hidden="true" />
            {t("dashboardLayout.logout")}
          </button>
          {logoutError && (
            <p role="alert" className="mb-0 mt-2 px-2 text-xs text-error">
              {t("dashboardLayout.logoutError")}
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
