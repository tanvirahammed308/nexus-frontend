
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";

import { makeStore, type AppStore } from "@/lib/store";
import api from "@/lib/Axios";

import {
  logout,
  setAuthLoading,
  setCredentials,
  type AuthUser,
} from "@/lib/features/auth/authSlice";

interface StoreProviderProps {
  children: ReactNode;
}

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  if (!("id" in value) || !("name" in value) || !("email" in value)) {
    return false;
  }

  return (
    (typeof value.id === "string" || typeof value.id === "number") &&
    typeof value.name === "string" &&
    typeof value.email === "string"
  );
}

export default function StoreProvider({
  children,
}: StoreProviderProps) {
  const [store] = useState<AppStore>(() => makeStore());

  useEffect(() => {
    let cancelled = false;

    async function restoreAuthentication(): Promise<void> {
      // console.log("========== AUTH RESTORE START ==========");

      store.dispatch(setAuthLoading(true));

      try {
        const accessToken = localStorage.getItem("accessToken");

        // console.log("Access token exists:", Boolean(accessToken));

        if (!accessToken) {
          console.log("No access token found.");

          if (!cancelled) {
            store.dispatch(logout());
          }

          return;
        }

        // console.log(
        //   "Auth API URL:",
        //   api.getUri({ url: "/auth/me", method: "get" })
        // );

        const response = await api.get("/auth/me");

        if (cancelled) return;

        // console.log("Auth response status:", response.status);
        // console.log("Auth response data:", response.data);

        const user: unknown =
          response.data?.user ?? response.data;

        if (!isAuthUser(user)) {
          throw new Error("Invalid user data received from /auth/me");
        }

        store.dispatch(
          setCredentials({
              id: user.id,
    name: user.name ?? "",
    email: user.email,
    role: user.role,
          })
        );

        // console.log("Authentication restored successfully.");
      } catch (error: unknown) {
        if (cancelled) return;

        if (typeof error === "object" && error !== null) {
          const apiError = error as {
            message?: string;
            response?: {
              status?: number;
              data?: unknown;
            };
          };

          console.error("Auth restore failed:", {
            message: apiError.message,
            status: apiError.response?.status,
            data: apiError.response?.data,
          });

          const status = apiError.response?.status;

          if (status === 401 || status === 403) {
            localStorage.removeItem("accessToken");
          }
        } else {
          console.error("Auth restore failed:", error);
        }

        store.dispatch(logout());
      } finally {
        if (!cancelled) {
          store.dispatch(setAuthLoading(false));
          // console.log("========== AUTH RESTORE END ==========");
        }
      }
    }

    void restoreAuthentication();

    return () => {
      cancelled = true;
    };
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
