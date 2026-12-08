import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Globe2,
  LogOut,
  Menu,
  UserRound,
  Wallet2,
  X,
} from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Chip from "../ui/Chip";
import { useAuth } from "../../hooks/useAuth";
import { useProfile } from "../../hooks/useProfile";
import useDashboardStats from "../../hooks/useDashboardStats";
import Logo from "../../assets/Logo.png";

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { user: authUser, logout } = useAuth();
  const profileQuery = useProfile();
  const profile = profileQuery.data?.profile;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuPath, setMobileMenuPath] = useState(null);
  const isMobileMenuOpen = mobileMenuPath === pathname;
  const mobileMenuRef = useRef(null);
  const profileDropdownRef = useRef(null);
  const displayName =
    profile?.fullName ||
    authUser?.fullName ||
    authUser?.FullName ||
    t("navbar.defaultName");
  const profileImage =
    profile?.profileImage ||
    profile?.ProfileImage ||
    authUser?.profileImage ||
    authUser?.ProfileImage;
  const dashboardStats = useDashboardStats();
  const availableBalance = dashboardStats.data?.availableBalance ?? 0;

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;

    const handleOutsidePointerDown = (event) => {
      if (!mobileMenuRef.current?.contains(event.target)) {
        setMobileMenuPath(null);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!profileMenuOpen) return undefined;

    const handleOutsidePointerDown = (event) => {
      if (!profileDropdownRef.current?.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);

  const signOut = () => {
    setMobileMenuPath(null);
    setProfileMenuOpen(false);
    logout();
    navigate("/", { replace: true });
  };

  const mobileLinkClass = ({ isActive }) =>
    `flex w-full items-center rounded-xl px-4 py-3 text-[0.9375rem] font-semibold transition-colors ${
      isActive
        ? "bg-primary-700 text-white"
        : "text-neutral-700 hover:bg-primary-50"
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white">
      <nav
        aria-label={t("navbar.mainNavigation")}
        className="relative mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-3 px-3 sm:px-5 lg:px-6"
        dir={i18n.dir()}
      >
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <Link
            to="/explore"
            onClick={() => setMobileMenuPath(null)}
            className="flex shrink-0 items-center gap-2 text-primary-700"
          >
            <img className="h-10 w-10 object-contain" src={Logo} alt="" />
            <span className="text-base font-extrabold sm:text-lg">
              {t("navbar.brand")}
            </span>
          </Link>
        </div>

        <div className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 lg:flex">
          <NavLink
            to="/explore"
            end
            className={({ isActive }) =>
              `shrink-0 whitespace-nowrap rounded-full px-2 py-2 text-xs font-semibold transition-colors xl:px-3 ${
                isActive
                  ? "bg-primary-700 text-white"
                  : "text-neutral-600 hover:bg-neutral-50"
              }`
            }
          >
            {t("navbar.home")}
          </NavLink>
          <NavLink
            to="/explore/teachers-and-skills"
            className={({ isActive }) =>
              `shrink-0 whitespace-nowrap rounded-full px-2 py-2 text-xs font-semibold transition-colors xl:px-3 ${
                isActive
                  ? "bg-primary-700 text-white"
                  : "text-neutral-600 hover:bg-neutral-50"
              }`
            }
          >
            {t("navbar.exploreSkills")}
          </NavLink>
          <NavLink
            to="/bookings"
            className={({ isActive }) =>
              `shrink-0 whitespace-nowrap rounded-full px-2 py-2 text-xs font-semibold transition-colors xl:px-3 ${
                isActive
                  ? "bg-primary-700 text-white"
                  : "text-neutral-600 hover:bg-neutral-50"
              }`
            }
          >
            {t("navbar.myBookings")}
          </NavLink>
          <NavLink
            to="/requests"
            className={({ isActive }) =>
              `shrink-0 whitespace-nowrap rounded-full px-2 py-2 text-xs font-semibold transition-colors xl:px-3 ${
                isActive
                  ? "bg-primary-700 text-white"
                  : "text-neutral-600 hover:bg-neutral-50"
              }`
            }
          >
            {t("navbar.requests")}
          </NavLink>
          <NavLink
            to="/disputes"
            className={({ isActive }) =>
              `shrink-0 whitespace-nowrap rounded-full px-2 py-2 text-xs font-semibold transition-colors xl:px-3 ${
                isActive
                  ? "bg-primary-700 text-white"
                  : "text-neutral-600 hover:bg-neutral-50"
              }`
            }
          >
            {t("navbar.disputes")}
          </NavLink>
        </div>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/wallet"
              aria-label={t("navbar.openWalletBalance")}
              className="shrink-0 whitespace-nowrap rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
            >
              <Chip
                size="sm"
                active
                className="h-8 shrink-0 gap-2 whitespace-nowrap bg-accent-500 px-3 text-[11px] font-bold text-primary-900 hover:bg-accent-500"
              >
                <Wallet2 size={15} aria-hidden="true" />
                {t("navbar.balanceAmount", { amount: Number(availableBalance).toLocaleString("en-US") })}
              </Chip>
            </Link>
            {dashboardStats.isError && (
              <span role="alert" className="text-[10px] text-error">
                {t("navbar.balanceLoadError")}
              </span>
            )}
          </div>
          <div ref={profileDropdownRef} className="relative shrink-0">
            <Button
              type="button"
              variant="ghostSoft"
              size="sm"
              aria-label={t("navbar.profileAria", { name: displayName })}
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              onClick={() => setProfileMenuOpen((open) => !open)}
              className="h-10 min-w-0 shrink-0 gap-2 whitespace-nowrap rounded-full px-1.5 pe-2 text-neutral-800 hover:bg-primary-50"
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded-full border border-primary-100 object-cover"
                />
              ) : (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
                  {displayName.slice(0, 1)}
                </span>
              )}
              <span className="hidden max-w-28 truncate text-sm font-semibold xl:block">
                {displayName}
              </span>
              <ChevronDown
                size={15}
                className={`shrink-0 transition-transform ${profileMenuOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </Button>

            {profileMenuOpen && (
              <div
                role="menu"
                className="absolute end-0 top-[calc(100%+10px)] z-40 min-w-[200px] rounded-2xl border border-slate-100 bg-white py-2 shadow-lg"
              >
                <Link
                  to="/profile"
                  role="menuitem"
                  onClick={() => setProfileMenuOpen(false)}
                  className="flex h-10 items-center gap-3 px-4 text-sm font-semibold text-neutral-700 transition-colors hover:bg-primary-50 hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-primary-600"
                >
                  <UserRound size={17} aria-hidden="true" />
                  {t("navbar.profile")}
                </Link>
                <Link
                  to="/wallet"
                  role="menuitem"
                  onClick={() => setProfileMenuOpen(false)}
                  className="flex h-10 items-center gap-3 px-4 text-sm font-semibold text-neutral-700 transition-colors hover:bg-primary-50 hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-primary-600"
                >
                  <Wallet2 size={17} aria-hidden="true" />
                  {t("navbar.wallet")}
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    i18n.changeLanguage(i18n.language.startsWith("ar") ? "en" : "ar");
                  }}
                  className="flex h-10 w-full items-center gap-3 px-4 text-start text-sm font-semibold text-neutral-700 transition-colors hover:bg-primary-50 hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-primary-600"
                >
                  <Globe2 size={17} aria-hidden="true" />
                  {i18n.language.startsWith("ar") ? "English" : "العربية"}
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={signOut}
                  className="flex h-10 w-full items-center gap-3 px-4 text-start text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-600"
                >
                  <LogOut size={17} aria-hidden="true" />
                  {t("navbar.logout")}
                </button>
              </div>
            )}
          </div>
        </div>

        <div
          ref={mobileMenuRef}
          className="relative flex min-w-0 flex-1 items-center justify-between gap-2 lg:hidden"
        >
          <Link
            to="/explore"
            onClick={() => setMobileMenuPath(null)}
            className="flex min-w-0 shrink items-center gap-2 text-primary-700"
          >
            <img className="h-9 w-9 shrink-0 object-contain" src={Logo} alt="" />
            <span className="hidden truncate text-[1rem] font-extrabold min-[400px]:inline">
              {t("navbar.brand")}
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/wallet"
              aria-label={t("navbar.openWalletBalance")}
              onClick={() => setMobileMenuPath(null)}
              className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
            >
              <Chip
                size="sm"
                active
                className="h-8 gap-1.5 whitespace-nowrap bg-accent-500 px-2.5 text-[0.6875rem] font-bold text-primary-900 hover:bg-accent-500 sm:gap-2 sm:px-3"
              >
                <Wallet2 size={14} aria-hidden="true" />
                {t("navbar.balanceAmount", { amount: Number(availableBalance).toLocaleString("en-US") })}
              </Chip>
            </Link>
            <Button
              type="button"
              variant="ghostSoft"
              size="icon"
              aria-label={t("navbar.menu")}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation-menu"
              onClick={() =>
                setMobileMenuPath(isMobileMenuOpen ? null : pathname)
              }
              className="h-10 w-10 shrink-0 rounded-xl p-0 text-primary-700"
            >
              {isMobileMenuOpen ? (
                <X size={21} aria-hidden="true" />
              ) : (
                <Menu size={21} aria-hidden="true" />
              )}
            </Button>
          </div>

          <button
            type="button"
            aria-label={t("navbar.closeMenu")}
            tabIndex={isMobileMenuOpen ? 0 : -1}
            onClick={() => setMobileMenuPath(null)}
            className={`fixed inset-x-0 bottom-0 top-[76px] z-40 bg-neutral-900/30 transition-opacity duration-300 lg:hidden ${
              isMobileMenuOpen
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          />

          <div
            id="mobile-navigation-menu"
            aria-hidden={!isMobileMenuOpen}
            inert={!isMobileMenuOpen}
            className={`fixed bottom-0 right-0 top-[76px] z-50 w-[min(85vw,22rem)] overflow-y-auto border-l border-primary-100 bg-white p-3 shadow-xl transition-transform duration-300 ease-out sm:p-4 lg:hidden ${
              isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
            }`}
            dir={i18n.dir()}
          >
              <Link
                to="/profile"
                onClick={() => setMobileMenuPath(null)}
                className="mb-3 flex items-center gap-3 border-b border-neutral-100 px-2 pb-3 text-neutral-800"
              >
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt=""
                    className="h-11 w-11 shrink-0 rounded-full border border-primary-100 object-cover"
                  />
                ) : (
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-100 text-base font-bold text-primary-700">
                    {displayName.slice(0, 1)}
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate text-[0.9375rem] font-bold text-neutral-800">
                  {displayName}
                </span>
              </Link>

              <Link
                to="/wallet"
                onClick={() => setMobileMenuPath(null)}
                aria-label={t("navbar.openWalletBalance")}
                className="mb-2 flex items-center justify-between rounded-xl bg-accent-50 px-4 py-3 text-[0.8125rem] font-bold text-primary-800 transition-colors hover:bg-accent-100 focus-visible:outline-2 focus-visible:outline-primary-600"
              >
                <span className="inline-flex items-center gap-2">
                  <Wallet2 size={16} aria-hidden="true" />
                  {t("navbar.walletBalance")}
                </span>
                <span>
                  {Number(availableBalance).toLocaleString("en-US")} SYP
                </span>
              </Link>

              <div className="flex flex-col gap-1">
                <NavLink
                  to="/explore"
                  end
                  onClick={() => setMobileMenuPath(null)}
                  className={mobileLinkClass}
                >
                  {t("navbar.home")}
                </NavLink>
                <NavLink
                  to="/explore/teachers-and-skills"
                  onClick={() => setMobileMenuPath(null)}
                  className={mobileLinkClass}
                >
                  {t("navbar.exploreSkills")}
                </NavLink>
                <NavLink
                  to="/bookings"
                  onClick={() => setMobileMenuPath(null)}
                  className={mobileLinkClass}
                >
                  {t("navbar.myBookings")}
                </NavLink>
                <NavLink
                  to="/requests"
                  onClick={() => setMobileMenuPath(null)}
                  className={mobileLinkClass}
                >
                  {t("navbar.requests")}
                </NavLink>
                <NavLink
                  to="/disputes"
                  onClick={() => setMobileMenuPath(null)}
                  className={mobileLinkClass}
                >
                  {t("navbar.disputes")}
                </NavLink>
                <NavLink
                  to="/profile"
                  onClick={() => setMobileMenuPath(null)}
                  className={mobileLinkClass}
                >
                  {t("navbar.profile")}
                </NavLink>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={signOut}
                className="mt-3 h-11 w-full justify-start rounded-xl border-0 text-error hover:bg-error/5"
              >
                <LogOut size={16} aria-hidden="true" />
                {t("navbar.logout")}
              </Button>
          </div>
        </div>
      </nav>
    </header>
  );
}
