import { useEffect, useRef, useState } from "react";
import { Wallet2, LogOut, Menu, X, Settings } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Chip from "../ui/Chip";
import { useAuth } from "../../hooks/useAuth";
import useDashboardStats from "../../hooks/useDashboardStats";
import Logo from "../../assets/Logo.png";

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuPath, setMobileMenuPath] = useState(null);
  const isMobileMenuOpen = mobileMenuPath === pathname;
  const mobileMenuRef = useRef(null);
  const displayName = user?.FullName || t("navbar.defaultName");
  const profileImage = user?.ProfileImage;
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
        className="relative mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10"
        dir={i18n.dir()}
      >
        <div className="hidden shrink-0 items-center gap-8 lg:flex">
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

        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-2 lg:flex">
          <NavLink
            to="/explore"
            end
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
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
              `whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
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
              `whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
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
              `whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-primary-700 text-white"
                  : "text-neutral-600 hover:bg-neutral-50"
              }`
            }
          >
            {t("navbar.requests")}
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-primary-700 text-white"
                  : "text-neutral-600 hover:bg-neutral-50"
              }`
            }
          >
            {t("about")}
          </NavLink>
        </div>

        <div className="hidden shrink-0 items-center gap-2 sm:gap-4 lg:flex">
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/wallet"
              aria-label={t("navbar.openWalletBalance")}
              className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
            >
              <Chip
                size="sm"
                active
                className="h-8 gap-2 whitespace-nowrap bg-accent-500 px-4 text-[11px] font-bold text-primary-900 hover:bg-accent-500"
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
          <div className="flex shrink-0 items-center gap-1">
            <Link
              to="/profile"
              onClick={() => setProfileMenuOpen(false)}
              className="flex min-w-0 items-center gap-2 rounded-full py-1 ps-1 pe-2 text-neutral-800 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
              aria-label={t("navbar.profileAria", { name: displayName })}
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
            </Link>
            <div className="relative">
              <Button
                type="button"
                variant="ghostSoft"
                size="sm"
                aria-label={t("navbar.accountOptions")}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                onClick={() => setProfileMenuOpen((open) => !open)}
                className="h-9 min-w-0 gap-1 rounded-full px-2 text-neutral-700"
              >
                <Settings size={16} aria-hidden="true" />
                <span className="hidden xl:inline">{t("navbar.options")}</span>
              </Button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-[calc(100%+10px)] z-40 w-52 rounded-2xl border border-primary-100 bg-white p-2 shadow-lg"
                >
                  <p className="m-0 truncate px-3 py-2 text-sm font-bold text-neutral-800">
                    {displayName}
                  </p>
                  <Link
                    to="/profile"
                    role="menuitem"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex h-10 items-center rounded-xl px-3 text-sm font-semibold text-primary-700 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600"
                  >
                    {t("navbar.profile")}
                  </Link>
                  <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  role="menuitem"
                  onClick={signOut}
                  className="h-10 w-full justify-start rounded-xl border-0 text-error hover:bg-error/5"
                >
                  <LogOut size={16} aria-hidden="true" />
                  {t("navbar.logout")}
                  </Button>
                </div>
              )}
            </div>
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
                  to="/about"
                  onClick={() => setMobileMenuPath(null)}
                  className={mobileLinkClass}
                >
                  {t("about")}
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
