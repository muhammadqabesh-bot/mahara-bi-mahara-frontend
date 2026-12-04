import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicOnlyRoute from "./routes/PublicOnlyRoute";
import AdminRoute from "./routes/AdminRoute";
import MemberLayout from "./components/layout/MemberLayout";
import Landing from "./pages/public/Landing";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import RegisterProfile from "./pages/public/RegisterProfile";
import Home from "./pages/member/Home";
import Explore from "./pages/member/Explore";
import Bookings from "./pages/member/Bookings";
import Requests from "./pages/member/Requests";
import Wallet from "./pages/member/Wallet";
import Profile from "./pages/member/Profile";
import TeacherProfile from "./pages/member/TeacherProfile";
import { useRegistration } from "./hooks/useRegistration";
import { syncPendingSkillRequests } from "./utils/syncPendingSkillRequests";

function PendingSkillRequestNotice() {
  const { t } = useTranslation();
  const {
    pendingSkillRequests,
    setPendingSkillRequests,
    skillRequestSyncError,
    setSkillRequestSyncError,
  } = useRegistration();
  const [isRetrying, setIsRetrying] = useState(false);

  const retryPendingRequests = async () => {
    setIsRetrying(true);
    const { failedRequests, errors } =
      await syncPendingSkillRequests(pendingSkillRequests);
    setPendingSkillRequests(failedRequests);
    setSkillRequestSyncError(errors.join("\n"));
    setIsRetrying(false);
  };

  if (!skillRequestSyncError) return null;

  return (
    <aside
      role="alert"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-xl border border-error/30 bg-white p-4 text-sm text-neutral-800 shadow-lg"
    >
      <div>
        <p className="m-0 font-semibold">
          {t("registerProfilePage.skillRequestsFailed", {
            count: pendingSkillRequests.length,
          })}
        </p>
        <p className="mb-0 mt-1 whitespace-pre-line text-xs text-neutral-600">
          {skillRequestSyncError}
        </p>
      </div>
      <button
        type="button"
        disabled={isRetrying}
        onClick={retryPendingRequests}
        className="rounded-lg bg-primary-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
      >
        {isRetrying
          ? t("registerProfilePage.requestingSkill")
          : t("registerProfilePage.retrySkillRequests")}
      </button>
    </aside>
  );
}

function App() {
  return (
    <>
      <PendingSkillRequestNotice />
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/register/profile" element={<RegisterProfile />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<MemberLayout />}>
            <Route path="/explore" element={<Home />} />
            <Route
              path="/explore/teachers-and-skills"
              element={<Explore />}
            />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/teachers/:id" element={<TeacherProfile />} />
            <Route path="/wallet" element={<Wallet />} />
          </Route>

          <Route element={<AdminRoute />}>
            <Route path="/admin/users" element={<h1>إدارة المستخدمين</h1>} />
          </Route>
        </Route>
        {
          // بشوف كل مسارات يلي كتبها المستخدم غلط وبوجهه على الصفحة الرئيسية بدل ما يضل عالق بالصفحة يلي ما موجودة
        }
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
