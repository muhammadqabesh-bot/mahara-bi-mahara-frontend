import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicOnlyRoute from "./routes/PublicOnlyRoute";
import AdminRoute from "./routes/AdminRoute";
import MemberLayout from "./components/layout/MemberLayout";
import Landing from "./pages/public/Landing";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import RegisterProfile from "./pages/public/RegisterProfile";

function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/profile" element={<RegisterProfile />} />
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
      {
        // بشوف كل مسارات يلي كتبها المستخدم غلط وبوجهه على الصفحة الرئيسية بدل ما يضل عالق بالصفحة يلي ما موجودة
      }
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
