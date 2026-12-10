import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserRound, LogOut, ChevronDown } from "lucide-react";

export default function Header() {
  const navigate = useNavigate();

  const [showAccount, setShowAccount] = useState(false);

  // Get logged-in user details
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const username = user?.username || "User";

  // Logout
  const handleLogout = async () => {
  const result = await Swal.fire({
    title: "Are you sure?",
    text: "You will be logged out of your account.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#15803d",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, Logout",
    cancelButtonText: "Cancel",
    reverseButtons: true,
  });

  if (result.isConfirmed) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    await Swal.fire({
      title: "Logged Out!",
      text: "You have successfully logged out.",
      icon: "success",
      confirmButtonColor: "#15803d",
      timer: 1500,
      showConfirmButton: false,
    });

    navigate("/login", { replace: true });
  }
};

  return (
    <header className="flex items-center justify-between bg-white px-6 py-4 shadow-sm">

      {/* Header Title */}
      <h1 className="text-lg font-semibold text-slate-800">
        Isha'athussunna Madrasa LMS
      </h1>

      {/* User Account */}
      <div className="relative">

        <button
          type="button"
          onClick={() => setShowAccount((prev) => !prev)}
          className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-slate-100"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#176B55] text-white">
            <UserRound size={19} />
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {username}
            </p>

            <p className="text-xs text-slate-500">
              {user?.role || "Staff"}
            </p>
          </div>

          <ChevronDown size={17} className="text-slate-500" />
        </button>

        {/* Account Dropdown */}
        {showAccount && (
          <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">

            <div className="border-b border-slate-100 px-3 pb-3">
              <p className="text-xs text-slate-500">
                Logged in as
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {username}
              </p>

              <p className="mt-1 text-xs capitalize text-slate-500">
                Role: {user?.role || "Staff"}
              </p>
            </div>

            {/* No password display or change option */}

            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={18} />
              Logout
            </button>

          </div>
        )}
      </div>
    </header>
  );
}
