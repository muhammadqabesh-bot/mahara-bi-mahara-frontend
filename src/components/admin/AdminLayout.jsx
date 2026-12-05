import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AdminSidebar, AdminTopbar } from "./AdminSidebar";
import { ADMIN_SECTIONS } from "./adminSections";

const ADMIN_TITLE_KEYS = {
  "/admin": "overview.title",
  "/admin/payments": "sections.payments",
  "/admin/users": "sections.users",
  "/admin/skill-requests": "sections.skillRequests",
  "/admin/warnings": "sections.warnings",
  "/admin/badges": "sections.badges",
};

function getAdminTitleKey(pathname) {
  const section = ADMIN_SECTIONS.find(
    ({ path }) => pathname === `/admin/${path}`,
  );
  return section
    ? `sections.${section.key}`
    : ADMIN_TITLE_KEYS["/admin"];
}

export default function AdminLayout() {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const titleKey = ADMIN_TITLE_KEYS[pathname] || getAdminTitleKey(pathname);

  return (
    <div
      className="min-h-screen bg-neutral-50 text-neutral-900 lg:flex"
      dir={i18n.dir()}
    >
      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <AdminTopbar
          title={t(`admin.${titleKey}`)}
          onOpenMenu={() => setSidebarOpen(true)}
        />
        <div className="min-h-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
