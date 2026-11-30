import { Outlet, Link } from "react-router-dom";

export default function PublicLayout() {
  return (
    <div>
      <nav className="flex items-center justify-between p-4 border-b">
        <Link to="/" className="font-bold">
          مهارة بمهارة
        </Link>
        <div className="flex gap-4">
          <Link to="/login">تسجيل الدخول</Link>
          <Link to="/register">إنشاء حساب</Link>
        </div>
      </nav>
      <Outlet />
    </div>
  );
}
