import { Outlet, Link } from "react-router-dom";

export default function MemberLayout() {
  return (
    <div>
      <nav>
        <Link to="/explore">اكتشاف</Link> | <Link to="/wallet">المحفظة</Link>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
