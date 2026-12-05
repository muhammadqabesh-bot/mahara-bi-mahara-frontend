import { Languages, Menu, UserRound, Wallet2 } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../hooks/useAuth";
import useDashboardStats from "../../hooks/useDashboardStats";

const PAGE_TITLES = [
  ["/dashboard", "dashboard"],
  ["/explore/teachers-and-skills", "explore"],
  ["/requests", "requests"],
  ["/bookings", "lessons"],
  ["/wallet", "wallet"],
  ["/disputes", "disputes"],
  ["/teachers/", "profile"],
  ["/profile", "profile"],
  ["/account-settings", "settings"],
];

function getDisplayName(user, fallback) {
  return user?.FullName || user?.fullName || fallback;
}

export default function TopNavbar({ onOpenMenu }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const dashboardStats = useDashboardStats();
  const { pathname } = useLocation();
  const pageKey =
    PAGE_TITLES.find(([path]) =>
      path === "/dashboard" ? pathname === path : pathname.startsWith(path),
    )?.[1] || "dashboard";
  const displayName = getDisplayName(user, t("dashboardLayout.userFallback"));
  const profileImage = user?.ProfileImage || user?.profileImage;
  const availableBalance = Number(dashboardStats.data?.availableBalance) || 0;
  const formattedBalance = dashboardStats.isPending || dashboardStats.isError
    ? "—"
    : availableBalance.toLocaleString(i18n.language === "en" ? "en-US" : "ar-SY");

  return (
    <header
      className="sticky top-0 z-30 border-b border-neutral-100 bg-white/95 backdrop-blur"
      dir={i18n.dir()}
    >
      <div className="flex min-h-[4.5rem] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label={t("dashboardLayout.openMenu")}
            aria-controls="dashboard-sidebar"
            onClick={onOpenMenu}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-neutral-100 text-primary-700 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600 lg:hidden"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <p className="mb-0 text-[10px] font-bold text-neutral-400 sm:text-xs">
              {t("dashboardLayout.eyebrow")}
            </p>
            <h1 className="m-0 truncate text-base font-extrabold text-primary-900 sm:text-lg">
              {t(`dashboardLayout.pageTitles.${pageKey}`)}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <button
            type="button"
            aria-label={t("switch_lang")}
            title={t("switch_lang")}
            onClick={() =>
              i18n.changeLanguage(i18n.language === "ar" ? "en" : "ar")
            }
            className="inline-flex h-9 w-9 items-center justify-center gap-2 rounded-full border border-neutral-100 text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600 sm:w-auto sm:px-3"
          >
            <Languages size={17} aria-hidden="true" />
            <span className="hidden text-xs font-bold sm:inline">
              {t("switch_lang")}
            </span>
          </button>
          <Link
            to="/wallet"
            aria-label={t("dashboardLayout.availableBalanceLink")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-accent-200 bg-accent-50 px-3 text-[11px] font-extrabold text-primary-800 transition-colors hover:bg-accent-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 sm:gap-2 sm:px-4 sm:text-sm"
          >
            <Wallet2 size={16} aria-hidden="true" />
            <span>
            <span className="hidden sm:inline">{formattedBalance} </span>
            <span className="sm:hidden">
              {dashboardStats.isPending || dashboardStats.isError
                ? "—"
                : (availableBalance / 1000).toLocaleString(
                    i18n.language === "en" ? "en-US" : "ar-SY",
                  )}
              {!dashboardStats.isPending && !dashboardStats.isError && "k"}{" "}
            </span>
              SYP
              <span className="hidden sm:inline">
                {" "}
                {t("dashboardLayout.available")}
              </span>
            </span>
          </Link>
          <Link
            to="/profile"
            aria-label={t("dashboardLayout.openProfile", { name: displayName })}
            className="flex min-w-0 items-center gap-2 rounded-full p-1 pe-2 text-neutral-800 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt=""
                className="h-9 w-9 shrink-0 rounded-full border border-primary-100 object-cover"
              />
            ) : (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-100 text-sm font-extrabold text-primary-700">
                {displayName.trim().charAt(0)}
              </span>
            )}
            <span className="hidden max-w-28 truncate text-xs font-bold sm:block">
              {displayName}
            </span>
            <UserRound
              size={15}
              className="hidden text-primary-600 sm:block"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </header>
  );
}
