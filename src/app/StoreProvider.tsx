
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

import { hydrateCart } from "@/lib/features/cart/cartSlice";
import type { CartItem } from "@/types/cart";

interface StoreProviderProps {
  children: ReactNode;
}

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  if (
    !("id" in value) ||
    !("name" in value) ||
    !("email" in value) ||
    !("role" in value)
  ) {
    return false;
  }

  return (
    (typeof value.id === "string" || typeof value.id === "number") &&
    typeof value.name === "string" &&
    typeof value.email === "string" &&
    (value.role === "USER" || value.role === "ADMIN")
  );
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  if (
    !("productId" in value) ||
    !("name" in value) ||
    !("image" in value) ||
    !("price" in value) ||
    !("quantity" in value) ||
    !("stock" in value)
  ) {
    return false;
  }

  return (
    typeof value.productId === "string" &&
    typeof value.name === "string" &&
    (typeof value.image === "string" || value.image === null) &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity) &&
    value.quantity >= 1 &&
    typeof value.stock === "number" &&
    Number.isInteger(value.stock) &&
    value.stock >= value.quantity
  );
}

export default function StoreProvider({
  children,
}: StoreProviderProps) {
  const [store] = useState<AppStore>(() => makeStore());

  useEffect(() => {
    let cancelled = false;

    // Restore cart from localStorage.
    try {
      const savedCart = localStorage.getItem("nexcart-cart");

      if (savedCart) {
        const parsedCart: unknown = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          const validCart = parsedCart.filter(isCartItem);

          store.dispatch(hydrateCart(validCart));
        }
      }
    } catch (error: unknown) {
      console.error("Cart restore failed:", error);
      localStorage.removeItem("nexcart-cart");
    }

    // Save cart changes.
    const saveCart = () => {
      try {
        const cartItems = store.getState().cart.items;

        localStorage.setItem(
          "nexcart-cart",
          JSON.stringify(cartItems)
        );
      } catch (error: unknown) {
        console.error("Cart save failed:", error);
      }
    };

    saveCart();

    const unsubscribeCart = store.subscribe(saveCart);

    // Restore authentication.
    async function restoreAuthentication(): Promise<void> {
      store.dispatch(setAuthLoading(true));

      try {
        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
          if (!cancelled) {
            store.dispatch(logout());
          }

          return;
        }

        const response = await api.get("/auth/me");

        if (cancelled) return;

        const user: unknown =
          response.data?.user ?? response.data;

        if (!isAuthUser(user)) {
          throw new Error(
            "Invalid user data received from /auth/me"
          );
        }

        store.dispatch(
          setCredentials({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          })
        );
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
        }
      }
    }

    void restoreAuthentication();

    return () => {
      cancelled = true;
      unsubscribeCart();
    };
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
