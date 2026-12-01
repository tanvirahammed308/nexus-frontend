
"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { FiEye, FiEyeOff } from "react-icons/fi";

import api from "@/lib/Axios";
import { setCredentials } from "@/lib/features/auth/authSlice";

import type { RootState, AppDispatch } from "@/lib/store";
import Alert from "@/components/ui/Alert";

type UserRole = "USER" | "ADMIN";
type AlertType = "success" | "error";

interface LoginResponse {
  accessToken?: string;
  access_token?: string;
  token?: string;
}

interface AuthUser {
  id: string | number;
  name: string | null;
  email: string;
  role: UserRole;
}

interface AlertState {
  type: AlertType;
  message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAuthUser(value: unknown): value is AuthUser {
  if (!isRecord(value)) return false;

  return (
    (typeof value.id === "string" || typeof value.id === "number") &&
    (typeof value.name === "string" || value.name === null) &&
    typeof value.email === "string" &&
    (value.role === "USER" || value.role === "ADMIN")
  );
}

function getErrorMessage(error: unknown): string {
  const fallbackMessage = "Login failed. Please try again.";

  if (!isRecord(error)) return fallbackMessage;

  const response = error.response;

  if (isRecord(response) && isRecord(response.data)) {
    const message = response.data.message;

    if (Array.isArray(message)) {
      return message
        .filter((item): item is string => typeof item === "string")
        .join(", ");
    }

    if (typeof message === "string") {
      return message;
    }
  }

  return typeof error.message === "string"
    ? error.message
    : fallbackMessage;
}

const CLEAR_LOGIN_FORM_EVENT = "clear-login-form";
const CLEAR_LOGIN_FORM_FLAG = "clearLoginFormOnLogout";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const { isAuthenticated, isLoading } = useSelector(
    (state: RootState) => state.auth
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);
  const [isLoginRedirecting, setIsLoginRedirecting] = useState(false);

  const redirectTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const alertTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear login form when user logs out.
  useEffect(() => {
    function clearLoginForm() {
      setEmail("");
      setPassword("");
      setShowPassword(false);
      setAlert(null);

      if (alertTimerRef.current) {
        clearTimeout(alertTimerRef.current);
      }
    }

    // Handle logout when Login Page is already mounted.
    window.addEventListener(
      CLEAR_LOGIN_FORM_EVENT,
      clearLoginForm
    );

    // Handle logout when Login Page mounts after logout.
    const shouldClearForm = sessionStorage.getItem(
      CLEAR_LOGIN_FORM_FLAG
    );

    if (shouldClearForm === "true") {
      clearLoginForm();
      sessionStorage.removeItem(CLEAR_LOGIN_FORM_FLAG);
    }

    return () => {
      window.removeEventListener(
        CLEAR_LOGIN_FORM_EVENT,
        clearLoginForm
      );
    };
  }, []);

  // Show alert and automatically close after 3 seconds.
  function showAlert(type: AlertType, message: string) {
    if (alertTimerRef.current) {
      clearTimeout(alertTimerRef.current);
    }

    setAlert({ type, message });

    alertTimerRef.current = setTimeout(() => {
      setAlert(null);
    }, 3000);
  }

  // Redirect already authenticated users.
  useEffect(() => {
    if (!isLoading && isAuthenticated && !isLoginRedirecting) {
      router.replace("/");
    }
  }, [isAuthenticated, isLoading, isLoginRedirecting, router]);

  // Cleanup timers.
  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }

      if (alertTimerRef.current) {
        clearTimeout(alertTimerRef.current);
      }
    };
  }, []);

  async function handleLogin(
    event: FormEvent<HTMLFormElement>
  ): Promise<void> {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setAlert(null);

    if (alertTimerRef.current) {
      clearTimeout(alertTimerRef.current);
    }

    try {
      // 1. Login request.
      const loginResponse = await api.post<LoginResponse>(
        "/auth/login",
        {
          email: email.trim(),
          password,
        }
      );

      // 2. Extract access token.
      const accessToken =
        loginResponse.data.accessToken ??
        loginResponse.data.access_token ??
        loginResponse.data.token;

      if (!accessToken) {
        throw new Error("Access token was not found.");
      }

      // 3. Save token.
      localStorage.setItem("accessToken", accessToken);

      // 4. Get authenticated user.
      const meResponse = await api.get<unknown>("/auth/me", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      // 5. Extract user.
      const responseData: unknown = meResponse.data;

      const userData =
        isRecord(responseData) && "user" in responseData
          ? responseData.user
          : responseData;

      // 6. Validate user.
      if (!isAuthUser(userData)) {
        throw new Error("Invalid user information received.");
      }

      // 7. Prevent automatic redirect.
      setIsLoginRedirecting(true);

      // 8. Update Redux.
      dispatch(
        setCredentials({
          id: userData.id,
          name: userData.name ?? "",
          email: userData.email,
          role: userData.role,
        })
      );

      // 9. Show success alert.
      showAlert("success", "Login successful! Welcome back.");

      // 10. Redirect after 3 seconds.
      redirectTimerRef.current = setTimeout(() => {
        router.replace("/");
      }, 3000);
    } catch (error: unknown) {
      console.error("Login failed:", error);

      setIsLoginRedirecting(false);

      localStorage.removeItem("accessToken");

      showAlert("error", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  // Hide page while authentication is being restored.
  if (isLoading || (isAuthenticated && !isLoginRedirecting)) {
    return null;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      {/* Custom Alert */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => {
            setAlert(null);

            if (alertTimerRef.current) {
              clearTimeout(alertTimerRef.current);
            }
          }}
        />
      )}

      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            Welcome Back
          </h1>

          <p className="text-gray-500">
            Login to your account
          </p>
        </div>

        {/* Login Form */}
        <form
          onSubmit={handleLogin}
          className="space-y-5"
          autoComplete="off"
        >
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              name="login-email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="off"
              required
              disabled={loading}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="login-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="new-password"
                required
                disabled={loading}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-12 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
              />

              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                disabled={loading}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                aria-pressed={showPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-blue-600 disabled:cursor-not-allowed"
              >
                {showPassword ? (
                  <FiEyeOff size={20} />
                ) : (
                  <FiEye size={20} />
                )}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* Register Link */}
        <p className="mt-6 text-center text-sm text-gray-600">
          Do not have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-blue-600 hover:underline"
          >
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}
