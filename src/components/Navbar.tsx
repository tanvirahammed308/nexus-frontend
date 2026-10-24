"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { FaShoppingBag, FaUser, FaBars } from "react-icons/fa";

export default function Navbar() {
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
          <motion.div whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.92 }}>
            <Link
              href="/login"
              aria-label="Login"
              className="inline-flex items-center justify-center transition-colors hover:text-[#01A6E4]"
            >
              <FaUser className="text-lg sm:text-xl" />
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.92 }}>
            <Link
              href="/cart"
              aria-label="Shopping cart"
              className="inline-flex items-center justify-center transition-colors hover:text-[#01A6E4]"
            >
              <FaShoppingBag className="text-xl sm:text-2xl" />
            </Link>
          </motion.div>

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