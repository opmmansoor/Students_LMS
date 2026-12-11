
import { Outlet } from "react-router-dom";
import Sidebar from "./components/AdminSidebar";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-[#F3F6F5]">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="ml-64 min-h-screen p-6">
        <Outlet />
      </main>

    </div>
  );
}
