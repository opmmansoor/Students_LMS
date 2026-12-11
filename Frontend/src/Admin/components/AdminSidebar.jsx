
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  ClipboardList,
  BookOpen,
  Trash2,
  ChartNoAxesCombined,
  School,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Staffs",
    path: "/staffs",
    icon: Users,
  },
  {
    name: "Students",
    path: "/students",
    icon: GraduationCap,
  },
  {
    name: "Activities",
    path: "/activities",
    icon: ClipboardList,
  },
  {
    name: "Exam",
    path: "/exams",
    icon: BookOpen,
  },
  {
    name: "Trash List",
    path: "/trash",
    icon: Trash2,
  },
  {
    name: "Reports",
    path: "/reports",
    icon: ChartNoAxesCombined,
  },
];

export default function AdminSidebar() {
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-200 bg-white">

      {/* Logo / Header */}
      <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#176B55] text-xl font-bold text-white">
          I
        </div>

        <div>
          <h1 className="text-sm font-bold text-[#173F35]">
            ISHA'ATHUSSUNNA
          </h1>

          <p className="text-xs text-slate-500">
            Madrasa LMS
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">

        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Main Menu
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-[#176B55] text-white shadow-sm"
                    : "text-slate-600 hover:bg-emerald-50 hover:text-[#176B55]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={19}
                    strokeWidth={isActive ? 2.5 : 2}
                  />

                  <span>{item.name}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-100 p-4">
        <div className="rounded-lg bg-emerald-50 p-3">
          <div className="flex items-center gap-2">
            <School size={18} className="text-[#176B55]" />

            <span className="text-xs font-semibold text-[#176B55]">
              Madrasa Management
            </span>
          </div>

          <p className="mt-1 text-xs text-slate-500">
            Student Performance LMS
          </p>
        </div>
      </div>

    </aside>
  );
}
