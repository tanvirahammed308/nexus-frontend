"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  FaArrowRight,
  FaShippingFast,
  FaShieldAlt
} from "react-icons/fa";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <section className="grid min-h-[480px] items-center gap-10 overflow-hidden rounded-3xl bg-emerald-50 p-8 md:grid-cols-2 md:p-14">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Welcome to NexaCart
          </p>

          <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-6xl">
            Discover products.
            <span className="block text-emerald-700">
              Love every choice.
            </span>
          </h1>

          <p className="mt-5 max-w-lg leading-7 text-gray-600">
            Explore everyday essentials with a simple and enjoyable
            shopping experience.
          </p>

          <Link
            href="#products"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-emerald-700 px-6 py-3 font-semibold text-white hover:bg-emerald-800"
          >
            Explore products <FaArrowRight />
          </Link>

          <div className="mt-8 flex flex-wrap gap-6 text-sm text-gray-600">
            <span className="flex items-center gap-2">
              <FaShippingFast className="text-emerald-700" />
              Easy shopping
            </span>

            <span className="flex items-center gap-2">
              <FaShieldAlt className="text-emerald-700" />
              Secure checkout
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="overflow-hidden rounded-3xl"
        >
          <img
            src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1000&q=80"
            alt="NexaCart featured products"
            className="h-[320px] w-full object-cover md:h-[400px]"
          />
        </motion.div>
      </section>

      <section id="products" className="py-16">
        <h2 className="text-3xl font-bold">Featured Products</h2>
        <p className="mt-3 text-gray-600">
          Product listing and backend integration will go here.
        </p>
      </section>
    </main>
  );
}