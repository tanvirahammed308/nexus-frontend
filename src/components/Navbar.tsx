
"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";

import {
  FaShoppingBag,
  FaUser,
  FaBars,
  FaSignOutAlt,
  FaTimes,
  FaTachometerAlt,
} from "react-icons/fa";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { logout } from "@/lib/features/auth/authSlice";

export default function Navbar() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const { user, isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth
  );

  // Navigation links
  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Cart", href: "/cart" },
    { name: "Orders", href: "/user/orders" },
  ];

  // Dashboard URL based on user role
  const dashboardUrl =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : "/user/dashboard";

  // Close dropdown and mobile menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setIsDropdownOpen(false);
      }

      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(target)
      ) {
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Handle user icon / username click
  function handleAuthClick() {
    if (isLoading) return;

    if (isAuthenticated && user) {
      setIsDropdownOpen((prev) => !prev);
      return;
    }

    router.push("/login");
  }

  // Logout
  function handleLogout() {
    // Remove authentication token
    localStorage.removeItem("accessToken");

    // Signal Login page to clear email and password
    sessionStorage.setItem("clearLoginFormOnLogout", "true");

    // Clear Redux authentication state
    dispatch(logout());

    // Close dropdown and mobile menu
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);

    // Redirect to login page
    router.replace("/login");
  }

  // Close mobile menu
  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#01A6E4]/20 bg-white/95 backdrop-blur-md">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:px-5 sm:py-4">

        {/* Logo */}
        <Link
          href="/"
          aria-label="NexaCart home"
          onClick={closeMobileMenu}
          className="relative block h-12 w-36 shrink-0 sm:h-14 sm:w-44 lg:h-16 lg:w-52"
        >
          <Image
            src="/images/logo.jpg"
            alt="NexaCart Logo"
            fill
            priority
            sizes="(max-width: 640px) 144px, (max-width: 1024px) 176px, 208px"
            className="object-contain object-left"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-5 text-sm font-semibold md:flex lg:gap-7 lg:text-base">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[#2B426A] transition-colors hover:text-[#01A6E4]"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-3 text-[#2B426A] sm:gap-4">

          {/* User Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={handleAuthClick}
              disabled={isLoading}
              aria-expanded={isDropdownOpen}
              aria-haspopup={isAuthenticated ? "menu" : undefined}
              className="inline-flex items-center gap-2 font-semibold transition-colors hover:text-[#01A6E4] disabled:cursor-wait"
            >
              {isAuthenticated && user ? (
                <>
                  <span className="max-w-28 truncate text-sm sm:max-w-40 sm:text-base">
                    {user.name}
                  </span>

                  <span className="text-xs">
                    {isDropdownOpen ? "▲" : "▼"}
                  </span>
                </>
              ) : (
                <FaUser className="text-lg sm:text-xl" />
              )}
            </button>

            {/* User Dropdown Menu */}
            <AnimatePresence>
              {isAuthenticated && user && isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  role="menu"
                  className="absolute right-0 top-full mt-3 w-52 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg"
                >
                  {/* User Information */}
                  <div className="border-b border-gray-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-[#2B426A]">
                      {user.name}
                    </p>

                    <p className="truncate text-xs text-gray-500">
                      {user.email}
                    </p>

                    <span className="mt-1 inline-block rounded bg-sky-50 px-2 py-1 text-xs font-medium text-[#01A6E4]">
                      {user.role}
                    </span>
                  </div>

                  {/* Dashboard */}
                  <Link
                    href={dashboardUrl}
                    onClick={() => setIsDropdownOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[#2B426A] transition-colors hover:bg-sky-50 hover:text-[#01A6E4]"
                  >
                    <FaTachometerAlt />
                    Dashboard
                  </Link>

                  {/* Logout */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                  >
                    <FaSignOutAlt />
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Shopping Cart */}
          <motion.div
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.92 }}
          >
            <Link
              href="/cart"
              aria-label="Shopping cart"
              className="inline-flex items-center justify-center transition-colors hover:text-[#01A6E4]"
            >
              <FaShoppingBag className="text-xl sm:text-2xl" />
            </Link>
          </motion.div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="inline-flex items-center justify-center transition-colors hover:text-[#01A6E4] md:hidden"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            onClick={() =>
              setIsMobileMenuOpen((prev) => !prev)
            }
          >
            {isMobileMenuOpen ? (
              <FaTimes className="text-xl sm:text-2xl" />
            ) : (
              <FaBars className="text-xl sm:text-2xl" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            ref={mobileMenuRef}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-gray-100 bg-white md:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col px-4 py-3 sm:px-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMobileMenu}
                  className="border-b border-gray-100 py-3 text-sm font-semibold text-[#2B426A] transition-colors last:border-b-0 hover:text-[#01A6E4]"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
