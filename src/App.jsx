import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicOnlyRoute from "./routes/PublicOnlyRoute";
import AdminRoute from "./routes/AdminRoute";
import MemberLayout from "./components/layout/MemberLayout";
import PublicLayout from "./components/layout/PublicLayout";
import Landing from "./pages/public/Landing";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";

import { useAuth } from "./hooks/useAuth";

function App() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Routes>

      <Route element={<PublicOnlyRoute />}>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<MemberLayout />}>
          <Route path="/explore" element={<h1>اكتشاف</h1>} />
          <Route path="/wallet" element={<h1>المحفظة</h1>} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin/users" element={<h1>إدارة المستخدمين</h1>} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
