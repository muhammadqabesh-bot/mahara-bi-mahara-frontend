import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

export default function MemberLayout() {
  return (
    <div className="min-h-screen bg-neutral-50">
      <Navbar />
      <Outlet />
    </div>
  );
}
