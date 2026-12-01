"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

import {
  FiHome,
  FiPackage,
  FiUser,
  FiMapPin,
  FiHeart,
  FiLock,
  FiShoppingCart,
  FiLogOut,
  FiMenu,
  FiX,
  FiArrowRight,
} from "react-icons/fi";

import type { RootState, AppDispatch } from "@/lib/store";
import { logout } from "@/lib/features/auth/authSlice";

const navigation = [
  {
    name: "Dashboard",
    href: "/user/dashboard",
    icon: FiHome,
  },
  {
    name: "My Orders",
    href: "/user/orders",
    icon: FiPackage,
  },
  {
    name: "My Cart",
    href: "/user/cart",
    icon: FiShoppingCart,
  },
  {
    name: "My Profile",
    href: "/user/profile",
    icon: FiUser,
  },
  {
    name: "Address Book",
    href: "/user/addresses",
    icon: FiMapPin,
  },
  {
    name: "Wishlist",
    href: "/user/wishlist",
    icon: FiHeart,
  },
  {
    name: "Change Password",
    href: "/user/change-password",
    icon: FiLock,
  },
];

export default function UserDashboardPage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const pathname = usePathname();

  const { user, isAuthenticated, isLoading } = useSelector(
    (state: RootState) => state.auth
  );

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Authentication guard
  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }

    if (user.role === "ADMIN") {
      router.replace("/admin/dashboard");
    }
  }, [isLoading, isAuthenticated, user, router]);

  const handleLogout = () => {
    dispatch(logout());
    router.replace("/login");
  };

  if (isLoading || !isAuthenticated || !user || user.role !== "USER") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#01A6E4]" />
      </div>
    );
  }

  const firstName = user.name?.trim().split(" ")[0] || "Customer";

  const initials =
    user.name
      ?.trim()
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U";

  return (
    <div className="min-h-screen bg-[#F5F8FC]">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#2B426A] text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link href="/" className="text-2xl font-bold tracking-wide">
            Nexa<span className="text-[#01A6E4]">Cart</span>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <FiX size={22} />
          </button>
        </div>

        {/* User Information */}
        <div className="mx-5 mt-7 flex items-center gap-3 rounded-xl bg-white/10 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#01A6E4] text-lg font-bold">
            {initials}
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold">
              {user.name || "Customer"}
            </h3>

            <p className="truncate text-xs text-gray-300">{user.email}</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-8 flex-1 space-y-2 overflow-y-auto px-4">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Account Menu
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[#01A6E4] text-white shadow-lg"
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="border-t border-white/10 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
          >
            <FiLogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-72">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-5 shadow-sm sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#2B426A] hover:bg-gray-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <FiMenu size={23} />
            </button>

            <div>
              <h1 className="text-lg font-bold text-[#2B426A] sm:text-xl">
                My Dashboard
              </h1>

              <p className="hidden text-xs text-gray-500 sm:block">
                Manage your account and orders
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="rounded-lg bg-[#01A6E4]/10 px-4 py-2 text-sm font-semibold text-[#01A6E4] transition hover:bg-[#01A6E4] hover:text-white"
          >
            Visit Store
          </Link>
        </header>

        {/* Dashboard Body */}
        <div className="p-5 sm:p-8">
          {/* Welcome Section */}
          <div className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#2B426A] to-[#01A6E4] p-6 text-white shadow-lg sm:p-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="mb-2 text-sm text-blue-100">Welcome back!</p>

                <h2 className="text-2xl font-bold sm:text-3xl">
                  Hello, {firstName}!
                </h2>

                <p className="mt-3 max-w-lg text-sm leading-6 text-blue-50">
                  Welcome to your NexaCart account. Manage your orders, update
                  your profile, and explore your shopping activity from one
                  place.
                </p>
              </div>

              <div className="flex h-20 w-20 shrink-0 items-center justify-center self-start rounded-full border-4 border-white/30 bg-white/20 text-3xl font-bold sm:self-center">
                {initials}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h2 className="mb-5 text-lg font-bold text-[#2B426A]">
              Quick Actions
            </h2>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {/* My Orders */}
              <Link
                href="/user/orders"
                className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#01A6E4]">
                  <FiPackage size={23} />
                </div>

                <h3 className="font-bold text-[#2B426A]">My Orders</h3>

                <p className="mt-2 text-sm text-gray-500">
                  View and track your orders.
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#01A6E4]">
                  View Orders
                  <FiArrowRight className="transition group-hover:translate-x-1" />
                </div>
              </Link>

              {/* Shopping Cart */}
              <Link
                href="/user/cart"
                className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#01A6E4]">
                  <FiShoppingCart size={23} />
                </div>

                <h3 className="font-bold text-[#2B426A]">Shopping Cart</h3>

                <p className="mt-2 text-sm text-gray-500">
                  View your cart and manage your selected products.
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#01A6E4]">
                  View Cart
                  <FiArrowRight className="transition group-hover:translate-x-1" />
                </div>
              </Link>

              {/* My Profile */}
              <Link
                href="/user/profile"
                className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <FiUser size={23} />
                </div>

                <h3 className="font-bold text-[#2B426A]">My Profile</h3>

                <p className="mt-2 text-sm text-gray-500">
                  Update your personal information.
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#01A6E4]">
                  Edit Profile
                  <FiArrowRight className="transition group-hover:translate-x-1" />
                </div>
              </Link>

              {/* Address Book */}
              <Link
                href="/user/addresses"
                className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                  <FiMapPin size={23} />
                </div>

                <h3 className="font-bold text-[#2B426A]">Address Book</h3>

                <p className="mt-2 text-sm text-gray-500">
                  Manage your delivery addresses.
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#01A6E4]">
                  Manage Address
                  <FiArrowRight className="transition group-hover:translate-x-1" />
                </div>
              </Link>

              {/* Wishlist */}
              <Link
                href="/user/wishlist"
                className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-pink-50 text-pink-500">
                  <FiHeart size={23} />
                </div>

                <h3 className="font-bold text-[#2B426A]">Wishlist</h3>

                <p className="mt-2 text-sm text-gray-500">
                  Find your favorite products.
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#01A6E4]">
                  View Wishlist
                  <FiArrowRight className="transition group-hover:translate-x-1" />
                </div>
              </Link>
            </div>
          </div>

          {/* Account Information */}
          <div className="grid gap-6 xl:grid-cols-2">
            {/* Account Information Card */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-bold text-[#2B426A]">
                  Account Information
                </h2>

                <Link
                  href="/user/profile"
                  className="text-sm font-semibold text-[#01A6E4] hover:underline"
                >
                  Edit
                </Link>
              </div>

              <div className="space-y-5">
                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">
                    Full Name
                  </p>

                  <p className="mt-1 font-semibold text-gray-700">
                    {user.name || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">
                    Email Address
                  </p>

                  <p className="mt-1 break-all font-semibold text-gray-700">
                    {user.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">
                    Account Role
                  </p>

                  <span className="mt-2 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                    Customer
                  </span>
                </div>
              </div>
            </div>

            {/* Shopping Section */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#01A6E4]">
                  <FiShoppingCart size={22} />
                </div>

                <div>
                  <h2 className="font-bold text-[#2B426A]">
                    Continue Shopping
                  </h2>

                  <p className="text-xs text-gray-500">
                    Discover products at NexaCart
                  </p>
                </div>
              </div>

              <p className="text-sm leading-6 text-gray-500">
                Explore our latest products and find something you love. Your
                next favorite product might be waiting for you!
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#01A6E4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#028CC2]"
              >
                Explore Products
                <FiArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}