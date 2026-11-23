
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
} from "react-icons/fa";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { logout } from "@/lib/features/auth/authSlice";

export default function Navbar() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { user, isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function handleAuthClick() {
    if (isLoading) return;

    if (isAuthenticated) {
      setIsDropdownOpen((prev) => !prev);
      return;
    }

    router.push("/login");
  }

  function handleLogout() {
    localStorage.removeItem("accessToken");
    dispatch(logout());
    setIsDropdownOpen(false);
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#01A6E4]/20 bg-white/95 backdrop-blur-md">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:px-5 sm:py-4">

        {/* Logo */}
        <Link
          href="/"
          aria-label="NexaCart home"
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
          <Link
            href="/"
            className="text-[#2B426A] transition-colors hover:text-[#01A6E4]"
          >
            Home
          </Link>

          <Link
            href="/cart"
            className="text-[#2B426A] transition-colors hover:text-[#01A6E4]"
          >
            Cart
          </Link>

          <Link
            href="/orders"
            className="text-[#2B426A] transition-colors hover:text-[#01A6E4]"
          >
            Orders
          </Link>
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

            {/* Dropdown Menu */}
            <AnimatePresence>
              {isAuthenticated && isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  role="menu"
                  className="absolute right-0 top-full mt-3 w-44 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg"
                >
                  <div className="border-b border-gray-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-[#2B426A]">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {user?.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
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

          {/* Mobile Menu */}
          <button
            type="button"
            className="inline-flex items-center justify-center transition-colors hover:text-[#01A6E4] md:hidden"
            aria-label="Open menu"
            onClick={() => alert("Mobile menu will be added next.")}
          >
            <FaBars className="text-xl sm:text-2xl" />
          </button>

        </div>
      </nav>
    </header>
  );
}
