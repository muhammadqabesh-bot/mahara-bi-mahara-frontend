import { useState } from "react";
import { Wallet2, LogOut } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import Chip from "../ui/Chip";
import { useAuth } from "../../hooks/useAuth";
import useDashboardStats from "../../hooks/useDashboardStats";
import Logo from "../../assets/Logo.png";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const displayName = user?.FullName || "مرحباً بك";
  const profileImage = user?.ProfileImage;
  const dashboardStats = useDashboardStats();
  const availableBalance = dashboardStats.data?.availableBalance ?? 0;

  const signOut = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 bg-white">
      <nav
        aria-label="التنقل الرئيسي"
        className="relative mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10"
        dir="rtl"
      >
        <div className="flex shrink-0 items-center gap-8">
          <Link
            to="/explore"
            className="flex shrink-0 items-center gap-2 text-primary-700"
          >
            <img className="h-10 w-10 object-contain" src={Logo} alt="" />
            <span className="text-base font-extrabold sm:text-lg">
              مهارة بمهارة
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
            الرئيسية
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
            المدرّسين والمهارات
          </NavLink>
          <a
            href="/explore#sessions"
            className="whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold text-neutral-600 transition-colors hover:bg-neutral-50"
          >
            حجوزاتي
          </a>
          <a
            href="/explore#requests"
            className="whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold text-neutral-600 transition-colors hover:bg-neutral-50"
          >
            الطلبات
          </a>
          <NavLink
            to="/wallet"
            className="whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold text-neutral-600 transition-colors hover:bg-neutral-50"
          >
            حول
          </NavLink>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <Chip
              size="sm"
              active
              className="h-8 gap-2 whitespace-nowrap bg-accent-500 px-4 text-[11px] font-bold text-primary-900 hover:bg-accent-500"
            >
              <Wallet2 size={15} aria-hidden="true" />
              الرصيد: {Number(availableBalance).toLocaleString("en-US")} ل.س
            </Chip>
            {dashboardStats.isError && (
              <span role="alert" className="text-[10px] text-error">
                تعذر تحميل الرصيد
              </span>
            )}
          </div>
          <div className="relative">
            <Button
              type="button"
              variant="ghostSoft"
              size="sm"
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              onClick={() => setProfileMenuOpen((open) => !open)}
              className="h-10 min-w-0 gap-2 rounded-full px-1 text-neutral-800"
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  alt=""
                  className="h-9 w-9 rounded-full border border-primary-100 object-cover"
                />
              ) : (
                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
                  {displayName.slice(0, 1)}
                </span>
              )}
            </Button>

            {profileMenuOpen && (
              <div
                role="menu"
                className="absolute left-0 top-[calc(100%+10px)] z-40 w-52 rounded-2xl border border-primary-100 bg-white p-2 shadow-lg"
              >
                <p className="m-0 truncate px-3 py-2 text-sm font-bold text-neutral-800">
                  {displayName}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  role="menuitem"
                  onClick={signOut}
                  className="h-10 w-full justify-start rounded-xl border-0 text-error hover:bg-error/5"
                >
                  <LogOut size={16} aria-hidden="true" />
                  تسجيل الخروج
                </Button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
