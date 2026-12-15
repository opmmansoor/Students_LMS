
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  GraduationCap,
  ChartNoAxesColumn,
  School,
  PanelLeftClose,
  CalendarDays,
} from "lucide-react";

const menuItems = [
  { id: "overview", name: "Overview", icon: LayoutDashboard },
  { id: "students", name: "Students", icon: Users },
  { id: "activities", name: "Daily Activities", icon: ClipboardList },
  { id: "exams", name: "Exam Marks", icon: GraduationCap },
  { id: "monthly-status", name: "Monthly Status", icon: CalendarDays },
  { id: "reports", name: "Reports", icon: ChartNoAxesColumn },
];

export default function Sidebar({
  page,
  setPage,
  isOpen,
  toggleSidebar,
}) {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={toggleSidebar}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen flex-col
        bg-[#173B32] text-white shadow-xl
        transition-all duration-300 ease-in-out
        ${isOpen ? "w-64" : "w-20"}
        ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        {/* Header */}
        <div className="flex h-20 items-center justify-between px-4">
          {isOpen && (
            <div className="flex items-center gap-3">
              <School size={27} className="shrink-0 text-emerald-300" />

              <div>
                <h2 className="text-xs font-bold leading-5 tracking-wide">
                  ISHA`ATHUSSUNNA
                  <br />
                  MADRASA LMS
                </h2>

                <p className="text-[8px] text-emerald-200/60">
                  STUDENT PERFORMANCE PORTAL
                </p>
              </div>
            </div>
          )}

          {!isOpen && (
            <School size={27} className="mx-auto text-emerald-300" />
          )}

          <button
            onClick={toggleSidebar}
            className="rounded-lg p-2 text-emerald-100 transition hover:bg-[#244E43]"
            title={isOpen ? "Close sidebar" : "Open sidebar"}
          >
            <PanelLeftClose
              size={20}
              className={!isOpen ? "rotate-180" : ""}
            />
          </button>
        </div>

        {/* Workspace */}
        {isOpen && (
          <p className="mb-4 px-6 text-[10px] font-semibold tracking-[2px] text-emerald-200/50">
            WORKSPACE
          </p>
        )}

        {/* Navigation */}
        <nav className="flex flex-1 flex-col gap-2 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = page === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setPage(item.id);

                  // Close drawer after navigation on mobile
                  if (window.innerWidth < 768) {
                    toggleSidebar();
                  }
                }}
                title={!isOpen ? item.name : ""}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all
                  ${!isOpen ? "justify-center" : ""}
                  ${
                    isActive
                      ? "bg-[#176B55] text-white shadow-md"
                      : "text-emerald-50/70 hover:bg-[#244E43] hover:text-white"
                  }`}
              >
                <Icon size={19} className="shrink-0" />

                {isOpen && <span>{item.name}</span>}

                {isActive && isOpen && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-300" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        {isOpen && (
          <div className="border-t border-white/10 px-5 py-5">
            <p className="text-xs font-medium text-emerald-100/80">
              Academic Administration
            </p>

            <p className="mt-1 text-[10px] text-emerald-100/40">
              Learning Management System
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
