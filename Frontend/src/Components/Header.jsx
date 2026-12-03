import { Bell, CalendarDays } from "lucide-react";

export default function Header({ title }) {
  return (
    <header className="flex h-[70px] items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
      {/* Madrasa Name */}
      <div>
        <h2 className="text-sm font-bold text-slate-800 sm:text-base">
          Isha’athussunna Higher Secondary Madrasa LMS
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Chenakkal – University
        </p>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        <span className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
          <CalendarDays size={16} />
          {new Date().toLocaleDateString("en-IN")}
        </span>

        <button className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
          <Bell size={19} />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-[#176B55]">
          AD
        </div>
      </div>
    </header>
  );
}