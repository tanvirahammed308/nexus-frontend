
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

import {
  FaShoppingBag,
  FaUser,
  FaBars,
  FaSignOutAlt,
  FaTachometerAlt,
  FaTimes,
  FaSearch,
} from "react-icons/fa";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { logout } from "@/lib/features/auth/authSlice";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Products", href: "/products" },
  { name: "Contact", href: "/contact" },
  { name: "About Us", href: "/about" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();

  const { user, isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth
  );

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  const isAdmin = user?.role === "ADMIN";

  const dashboardLink = isAdmin
    ? "/admin/dashboard"
    : "/user/dashboard";

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setIsDropdownOpen(false);
      }

      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(target) &&
        mobileMenuButtonRef.current &&
        !mobileMenuButtonRef.current.contains(target)
      ) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const closeMenus = () => {
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    sessionStorage.setItem("clearLoginFormOnLogout", "true");

    dispatch(logout());
    closeMenus();

    router.replace("/login");
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    closeMenus();
    router.push(`/products?search=${encodeURIComponent(query)}`);
    setSearchQuery("");
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-md">
        {/* Announcement Bar */}
        <div className="bg-[#2B426A] px-4 py-2 text-center text-xs font-medium tracking-wide text-white sm:text-sm">
          Welcome to NexaCart — Your Everyday Shopping Destination
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between gap-4">

            {/* Logo */}
            <Link
              href="/"
              onClick={closeMenus}
              className="flex shrink-0 items-center"
            >
              <Image
                src="/images/logo.jpg"
                alt="NexaCart"
                width={160}
                height={48}
                priority
                className="h-10 w-auto object-contain"
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenus}
                  className={`relative py-2 text-sm font-semibold transition-colors ${
                    isActive(link.href)
                      ? "text-[#01A6E4]"
                      : "text-[#2B426A] hover:text-[#01A6E4]"
                  }`}
                >
                  {link.name}

                  {isActive(link.href) && (
                    <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#01A6E4]" />
                  )}
                </Link>
              ))}
            </nav>

            {/* Desktop Search */}
            <form
              onSubmit={handleSearch}
              className="hidden max-w-xs flex-1 items-center rounded-full border border-gray-200 bg-gray-50 px-4 py-2 transition focus-within:border-[#01A6E4] lg:flex"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search products..."
                className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
              />

              <button
                type="submit"
                aria-label="Search products"
                className="ml-2 text-[#2B426A] transition hover:text-[#01A6E4]"
              >
                <FaSearch />
              </button>
            </form>

            {/* Right Actions */}
            <div className="flex shrink-0 items-center gap-3 sm:gap-5">

              {/* Cart */}
              <Link
                href="/user/cart"
                onClick={closeMenus}
                aria-label="Shopping cart"
                className={`relative flex h-10 w-10 items-center justify-center rounded-full transition ${
                  isActive("/user/cart")
                    ? "bg-[#01A6E4]/10 text-[#01A6E4]"
                    : "text-[#2B426A] hover:bg-[#01A6E4]/10 hover:text-[#01A6E4]"
                }`}
              >
                <FaShoppingBag className="text-xl" />
              </Link>

              {/* User Dropdown */}
              {!isLoading && isAuthenticated && user && (
                <div ref={dropdownRef} className="relative hidden lg:block">
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen((prev) => !prev)}
                    className="flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-[#2B426A] transition hover:border-[#01A6E4] hover:text-[#01A6E4]"
                  >
                    <FaUser />
                    <span className="max-w-28 truncate">
                      {user.name}
                    </span>
                    <span className="text-xs">
                      {isDropdownOpen ? "▲" : "▼"}
                    </span>
                  </button>

                  <AnimatePresence>
                    {isDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.97 }}
                        transition={{ duration: 0.18 }}
                        className="absolute right-0 top-14 z-50 w-60 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl"
                      >
                        <div className="border-b border-gray-100 px-5 py-4">
                          <p className="truncate font-semibold text-[#2B426A]">
                            {user.name}
                          </p>
                          <p className="mt-1 truncate text-xs text-gray-500">
                            {user.email}
                          </p>
                        </div>

                        <div className="p-2">
                          <Link
                            href={dashboardLink}
                            onClick={closeMenus}
                            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-[#01A6E4]/10 hover:text-[#01A6E4]"
                          >
                            <FaTachometerAlt />
                            Dashboard
                          </Link>

                          

                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-500 transition hover:bg-red-50"
                          >
                            <FaSignOutAlt />
                            Logout
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Login - Last Desktop Action */}
              {!isLoading && !isAuthenticated && (
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="hidden items-center gap-2 rounded-full bg-[#01A6E4] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2B426A] lg:flex"
                >
                  <FaUser />
                  Login
                </Link>
              )}

              {/* Mobile Menu Button */}
              <button
                ref={mobileMenuButtonRef}
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-label={
                  isMobileMenuOpen ? "Close menu" : "Open menu"
                }
                aria-expanded={isMobileMenuOpen}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-[#2B426A] transition hover:bg-[#01A6E4]/10 hover:text-[#01A6E4] lg:hidden"
              >
                {isMobileMenuOpen ? (
                  <FaTimes className="text-xl" />
                ) : (
                  <FaBars className="text-xl" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              ref={mobileMenuRef}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-gray-100 bg-white lg:hidden"
            >
              <div className="mx-auto max-w-7xl space-y-3 px-4 py-5 sm:px-6">

                {/* Mobile Search */}
                <form
                  onSubmit={handleSearch}
                  className="flex items-center rounded-xl border border-gray-200 bg-gray-50 px-4 py-3"
                >
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search products..."
                    className="w-full bg-transparent text-sm outline-none"
                  />

                  <button
                    type="submit"
                    aria-label="Search products"
                    className="ml-2 text-[#01A6E4]"
                  >
                    <FaSearch />
                  </button>
                </form>

                {/* Mobile Navigation Links */}
                <nav className="space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={closeMenus}
                      className={`block rounded-xl px-4 py-3 text-sm font-semibold transition ${
                        isActive(link.href)
                          ? "bg-[#01A6E4]/10 text-[#01A6E4]"
                          : "text-[#2B426A] hover:bg-gray-50 hover:text-[#01A6E4]"
                      }`}
                    >
                      {link.name}
                    </Link>
                  ))}

                  <Link
                    href="/user/cart"
                    onClick={closeMenus}
                    className={`block rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      isActive("/cart")
                        ? "bg-[#01A6E4]/10 text-[#01A6E4]"
                        : "text-[#2B426A] hover:bg-gray-50 hover:text-[#01A6E4]"
                    }`}
                  >
                    Shopping Cart
                  </Link>
                </nav>

                {/* Mobile Auth Actions - Last */}
                <div className="border-t border-gray-100 pt-3">
                  {!isLoading && isAuthenticated && user ? (
                    <div className="space-y-2">
                      <div className="rounded-xl bg-gray-50 px-4 py-3">
                        <p className="font-semibold text-[#2B426A]">
                          {user.name}
                        </p>
                        <p className="mt-1 truncate text-xs text-gray-500">
                          {user.email}
                        </p>
                      </div>

                      <Link
                        href={dashboardLink}
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#2B426A] transition hover:bg-[#01A6E4]/10 hover:text-[#01A6E4]"
                      >
                        <FaTachometerAlt />
                        Dashboard
                      </Link>

                     
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-500 transition hover:bg-red-50"
                      >
                        <FaSignOutAlt />
                        Logout
                      </button>
                    </div>
                  ) : !isLoading ? (
                    <Link
                      href="/login"
                      onClick={closeMenus}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#01A6E4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2B426A]"
                    >
                      <FaUser />
                      Login
                    </Link>
                  ) : null}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
