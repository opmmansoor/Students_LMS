
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

// API URL from frontend .env
const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5001/api"
).replace(/\/+$/, "");

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setServerError("");
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!form.username.trim()) {
      newErrors.username = "Username is required";
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: form.username.trim(),
          password: form.password,
        }),
      });

      const responseText = await response.text();

      let data = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      // Handle backend errors
      if (!response.ok) {
        throw new Error(
          data.message || `Login failed: ${response.status}`
        );
      }

      // Check token
      if (!data.token) {
        throw new Error(
          "Authentication token was not received from the server."
        );
      }

      // Check user information
      if (!data.user || !data.user.role) {
        throw new Error(
          "User information was not received from the server."
        );
      }

      // Save token and user information
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Clear login form
      setForm({
        username: "",
        password: "",
      });

      // Redirect according to user role
      if (data.user.role === "admin") {
        navigate("/admin", { replace: true });
      } else if (data.user.role === "staff") {
        navigate("/", { replace: true });
      } else {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        throw new Error("Invalid user role. Please contact the administrator.");
      }

    } catch (error) {
      console.error("Login error:", error);

      if (error instanceof TypeError) {
        setServerError(
          "Cannot connect to the server. Please check your backend and API URL."
        );
      } else {
        setServerError(
          error.message || "Unable to login. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Input styles
  const inputClass = (field) =>
    `w-full rounded-lg border bg-white py-3 pl-10 pr-11 text-sm text-slate-800 outline-none transition ${
      errors[field]
        ? "border-red-400 focus:ring-2 focus:ring-red-100"
        : "border-slate-200 focus:border-[#176B55] focus:ring-2 focus:ring-emerald-100"
    }`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F3F6F5] px-4 py-10">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#176B55] text-2xl font-bold text-white shadow-md">
            I
          </div>

          <h1 className="text-xl font-bold text-[#173F35] sm:text-2xl">
            Isha’athussunna
          </h1>

          <p className="mt-1 text-sm font-medium text-slate-600">
            Higher Secondary Madrasa LMS
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Chenakkal – University
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">

          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              Welcome Back
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Login to continue to your LMS account
            </p>
          </div>

          {/* Server Error */}
          {serverError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {serverError}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
            noValidate
          >

            {/* Username */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Username
              </label>

              <div className="relative">
                <UserRound
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="Enter your username"
                  className={inputClass("username")}
                  autoComplete="username"
                />
              </div>

              {errors.username && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.username}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className={inputClass("password")}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#176B55] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#125642] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {/* Restricted Access Message */}
          <div className="mt-6 rounded-lg bg-slate-50 px-4 py-3 text-center">
            <p className="text-xs text-slate-500">
              This LMS is restricted to authorized users only.
            </p>

            <p className="mt-1 text-xs font-medium text-[#176B55]">
              Contact the administrator for login credentials.
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-5 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Isha’athussunna Madrasa LMS
        </p>

      </div>
    </div>
  );
}
