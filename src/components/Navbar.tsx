
"use client";

import { useState } from "react";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  FiShoppingCart,
  FiUser,
  FiMenu,
  FiX,
  FiLogOut,
  FiGrid,
  FiChevronDown,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { logout } from "@/lib/features/auth/authSlice";

// -------------------- Navigation Links --------------------

const navigationLinks = [
  { name: "Home", href: "/" },
  { name: "Products", href: "/products" },
  { name: "Contact Us", href: "/contact" },
  { name: "About Us", href: "/about" },
];

// -------------------- Navbar --------------------

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();

  // -------------------- Redux --------------------

  const { user, isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth,
  );

  const cartItems = useAppSelector(
    (state) => state.cart.items,
  );

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  // -------------------- Local States --------------------

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // -------------------- Logout Handler --------------------

  const handleLogout = () => {
    localStorage.removeItem("accessToken");

    sessionStorage.setItem(
      "clearLoginFormOnLogout",
      "true",
    );

    dispatch(logout());

    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);

    router.replace("/login");
  };

  // -------------------- Active Link --------------------

  const isActiveLink = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // -------------------- UI --------------------

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Main Navbar */}

        <div className="flex min-h-[76px] items-center justify-between gap-4">

          {/* Logo */}

          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex shrink-0 items-center"
          >
            <Image
              src="/images/logo.jpg"
              alt="NexaCart"
              width={150}
              height={55}
              priority
              className="h-12 w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}

          <nav className="hidden items-center gap-6 lg:flex">
            {navigationLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-2 text-sm font-semibold transition ${
                  isActiveLink(link.href)
                    ? "text-[#01A6E4]"
                    : "text-[#2B426A] hover:text-[#01A6E4]"
                }`}
              >
                {link.name}

                {isActiveLink(link.href) && (
                  <span className="absolute -bottom-1 left-0 h-0.5 w-full rounded-full bg-[#01A6E4]" />
                )}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}

          <div className="flex shrink-0 items-center gap-3">

            {/* Cart */}

            <Link
              href="/user/cart"
              aria-label="Shopping cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#2B426A] transition hover:bg-sky-50 hover:text-[#01A6E4]"
            >
              <FiShoppingCart size={22} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#01A6E4] px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* User Menu */}

            {!isLoading && isAuthenticated ? (
              <div className="relative hidden sm:block">

                <button
                  type="button"
                  onClick={() =>
                    setIsUserMenuOpen((prev) => !prev)
                  }
                  aria-expanded={isUserMenuOpen}
                  className="flex items-center gap-2 rounded-full border border-gray-200 px-3 py-2 text-sm font-semibold text-[#2B426A] transition hover:border-[#01A6E4] hover:text-[#01A6E4]"
                >
                  <FiUser size={17} />

                  <span className="max-w-24 truncate">
                    {user?.name ?? "Account"}
                  </span>

                  <FiChevronDown
                    size={15}
                    className={`transition ${
                      isUserMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-3 w-52 overflow-hidden rounded-xl border border-gray-100 bg-white py-2 shadow-xl">

                    <Link
                      href={
                        user?.role === "ADMIN"
                          ? "/admin/dashboard"
                          : "/user/dashboard"
                      }
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-sky-50 hover:text-[#01A6E4]"
                    >
                      <FiGrid size={17} />
                      Dashboard
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-3 text-left text-sm font-medium text-red-500 transition hover:bg-red-50"
                    >
                      <FiLogOut size={17} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              !isLoading && (
                <Link
                  href="/login"
                  className="hidden rounded-full bg-[#01A6E4] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2B426A] sm:inline-flex"
                >
                  Login
                </Link>
              )
            )}

            {/* Mobile Menu Button */}

            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen((prev) => !prev);
                setIsUserMenuOpen(false);
              }}
              aria-label={
                isMobileMenuOpen ? "Close menu" : "Open menu"
              }
              aria-expanded={isMobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#2B426A] transition hover:bg-sky-50 hover:text-[#01A6E4] lg:hidden"
            >
              {isMobileMenuOpen ? (
                <FiX size={24} />
              ) : (
                <FiMenu size={24} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}

        {isMobileMenuOpen && (
          <div className="border-t border-gray-100 py-5 lg:hidden">

            {/* Mobile Navigation */}

            <nav className="flex flex-col gap-1">
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`rounded-lg px-4 py-3 text-sm font-semibold transition ${
                    isActiveLink(link.href)
                      ? "bg-sky-50 text-[#01A6E4]"
                      : "text-[#2B426A] hover:bg-sky-50 hover:text-[#01A6E4]"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Mobile Account */}

            <div className="mt-4 border-t border-gray-100 pt-4">

              {isLoading ? null : isAuthenticated ? (
                <>
                  <div className="mb-3 flex items-center gap-3 px-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-50 text-[#01A6E4]">
                      <FiUser size={20} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#2B426A]">
                        {user?.name ?? "Account"}
                      </p>

                      <p className="text-xs text-gray-500">
                        {user?.email ?? ""}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={
                      user?.role === "ADMIN"
                        ? "/admin/dashboard"
                        : "/user/dashboard"
                    }
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-[#2B426A] transition hover:bg-sky-50 hover:text-[#01A6E4]"
                  >
                    <FiGrid size={17} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-semibold text-red-500 transition hover:bg-red-50"
                  >
                    <FiLogOut size={17} />
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center rounded-xl bg-[#01A6E4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2B426A]"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
