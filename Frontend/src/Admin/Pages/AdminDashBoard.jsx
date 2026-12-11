
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, UserPlus, ShieldCheck, LogOut } from "lucide-react";
import Swal from "sweetalert2";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:6000/api";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("staff");
  const [loading, setLoading] = useState(false);

  const handleCreateUser = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      Swal.fire("Required", "Enter username and password.", "warning");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create user.");
      }

      await Swal.fire({
        title: "User Created!",
        text: `Account for ${username} was created successfully.`,
        icon: "success",
        confirmButtonColor: "#15803d",
      });

      setUsername("");
      setPassword("");
      setRole("staff");
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Logout?",
      text: "Are you sure you want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Logout",
      confirmButtonColor: "#15803d",
    });

    if (result.isConfirmed) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-white px-6 py-4 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-green-800">
            Madrasa LMS
          </h1>
          <p className="text-sm text-gray-500">Administration Panel</p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-red-600 hover:bg-red-100"
        >
          <LogOut size={18} />
          Logout
        </button>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Admin Dashboard
          </h2>
          <p className="text-gray-500">
            Manage LMS accounts and access.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm">
            <div className="rounded-lg bg-green-100 p-3 text-green-700">
              <Users size={25} />
            </div>
            <div>
              <p className="text-sm text-gray-500">User Management</p>
              <h3 className="font-semibold text-gray-800">
                Manage Accounts
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
              <ShieldCheck size={25} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Access Control</p>
              <h3 className="font-semibold text-gray-800">
                Admin Protected
              </h3>
            </div>
          </div>
        </div>

        <section className="max-w-xl rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <UserPlus className="text-green-700" size={25} />
            <div>
              <h3 className="text-lg font-bold text-gray-800">
                Create New User
              </h3>
              <p className="text-sm text-gray-500">
                Create an account for an authorized LMS user.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateUser} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full rounded-lg border px-3 py-2 outline-none focus:border-green-600"
                autoComplete="off"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create temporary password"
                className="w-full rounded-lg border px-3 py-2 outline-none focus:border-green-600"
                autoComplete="new-password"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Account Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 outline-none focus:border-green-600"
              >
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-green-700 px-4 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create User"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
