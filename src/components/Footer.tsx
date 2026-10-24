"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  FaShoppingBag,
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaGithub,
  FaArrowRight,
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaHeart,
} from "react-icons/fa";
import Image from "next/image";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "All Products", href: "/products" },
  { label: "My Orders", href: "/orders" },
  { label: "My Account", href: "/profile" },
];

const supportLinks = [
  { label: "Contact Us", href: "/contact" },
  { label: "FAQs", href: "/faq" },
  { label: "Shipping Policy", href: "/shipping" },
  { label: "Privacy Policy", href: "/privacy" },
];

const socialLinks = [
  { label: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
  { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { label: "Twitter", href: "https://twitter.com", icon: FaTwitter },
  { label: "GitHub", href: "https://github.com", icon: FaGithub },
];

export default function Footer() {
  const shouldReduceMotion = useReducedMotion();

  const fadeUp = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <footer className="relative mt-20 overflow-hidden bg-[#2B426A] text-white">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#01A6E4]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#01A6E4]/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Newsletter banner */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
          className="relative -mt-8 mb-16 flex flex-col gap-6 overflow-hidden rounded-3xl bg-[#01A6E4] p-7 shadow-xl shadow-[#01A6E4]/10 sm:p-10 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="relative z-10 max-w-xl py-7">
            <span className="mb-3 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
              Stay in the loop
            </span>

            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Get the latest deals in your inbox.
            </h2>

            <p className="mt-3 text-sm leading-6 text-white/85 sm:text-base">
              Discover new arrivals, exclusive offers, and updates from Nexus.
            </p>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
            }}
            className="relative z-10 flex w-full max-w-md rounded-xl bg-white p-1.5 shadow-lg"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>

            <div className="flex min-w-0 flex-1 items-center gap-2 pl-3">
              <FaEnvelope className="shrink-0 text-[#2B426A]/50" />

              <input
                id="newsletter-email"
                type="email"
                placeholder="Enter your email"
                required
                className="w-full min-w-0 bg-transparent py-3 text-sm text-[#2B426A] outline-none placeholder:text-gray-400"
              />
            </div>

            <button
              type="submit"
              aria-label="Subscribe to newsletter"
              className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2B426A] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#203554] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B426A] focus-visible:ring-offset-2 sm:px-5"
            >
              Subscribe
              <FaArrowRight />
            </button>
          </form>
        </motion.div>

        {/* Main footer columns */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: shouldReduceMotion ? 0 : 0.1,
              },
            },
          }}
          className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12"
        >
          {/* Brand */}
          <motion.div
            variants={fadeUp}
            transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
          >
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


            <p className="mt-5 max-w-xs text-sm leading-7 text-white/70">
              Your everyday shopping destination. Explore quality products
              and enjoy a simpler, smarter shopping experience.
            </p>

            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/80 transition-all duration-300 hover:-translate-y-1 hover:border-[#01A6E4] hover:bg-[#01A6E4] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01A6E4]"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Quick links */}
          <motion.div
            variants={fadeUp}
            transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
          >
            <h3 className="text-base font-bold">Quick Links</h3>
            <div className="mt-5 h-1 w-10 rounded-full bg-[#01A6E4]" />

            <ul className="mt-5 space-y-3.5">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-[#01A6E4]"
                  >
                    <FaArrowRight
                      size={10}
                      className="text-[#01A6E4] transition-transform group-hover:translate-x-1"
                    />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Customer support */}
          <motion.div
            variants={fadeUp}
            transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
          >
            <h3 className="text-base font-bold">Customer Support</h3>
            <div className="mt-5 h-1 w-10 rounded-full bg-[#01A6E4]" />

            <ul className="mt-5 space-y-3.5">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-[#01A6E4]"
                  >
                    <FaArrowRight
                      size={10}
                      className="text-[#01A6E4] transition-transform group-hover:translate-x-1"
                    />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div
            variants={fadeUp}
            transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
          >
            <h3 className="text-base font-bold">Get in Touch</h3>
            <div className="mt-5 h-1 w-10 rounded-full bg-[#01A6E4]" />

            <ul className="mt-5 space-y-5">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#01A6E4]">
                  <FaMapMarkerAlt />
                </span>
                <div>
                  <p className="text-xs text-white/50">Our Location</p>
                  <p className="mt-1 text-sm text-white/80">
                    Bangladesh
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#01A6E4]">
                  <FaEnvelope />
                </span>
                <div>
                  <p className="text-xs text-white/50">Email Us</p>
                  <a
                    href="mailto:support@nexacart.com"
                    className="mt-1 block break-all text-sm text-white/80 transition-colors hover:text-[#01A6E4]"
                  >
                    support@nexacart.com
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#01A6E4]">
                  <FaPhoneAlt />
                </span>
                <div>
                  <p className="text-xs text-white/50">Call Us</p>
                  <p className="mt-1 text-sm text-white/80">
                    Contact our support team
                  </p>
                </div>
              </li>
            </ul>
          </motion.div>
        </motion.div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p className="text-xs leading-6 text-white/55 sm:text-sm">
            © {new Date().getFullYear()} Nexus. All rights reserved.
          </p>

          <p className="inline-flex items-center justify-center gap-1.5 text-xs text-white/55 sm:text-sm">
            Made with
            <FaHeart className="text-[#01A6E4]" />
            for smarter shopping
          </p>

          <div className="flex items-center justify-center gap-4 text-xs text-white/55 sm:text-sm">
            <Link
              href="/privacy"
              className="transition-colors hover:text-[#01A6E4]"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-[#01A6E4]"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
