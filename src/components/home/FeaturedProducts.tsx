
"use client";

import { useEffect } from "react";
import Link from "next/link";

import {
  FiArrowRight,
  FiPackage,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  fetchProducts,
  clearProductError,
} from "@/lib/features/products/productSlice";

import FeaturedProductCard from "@/components/products/FeaturedProductCard";

// -------------------- Featured Products --------------------

export default function FeaturedProducts() {
  const dispatch = useAppDispatch();

  const { products, isLoading, error } = useAppSelector(
    (state) => state.products,
  );

  // -------------------- Fetch Products --------------------

  useEffect(() => {
    void dispatch(fetchProducts());
  }, [dispatch]);

  const featuredProducts = products.slice(0, 4);

  // -------------------- UI --------------------

  return (
    <section className="relative overflow-hidden bg-[#F8FAFD] py-16 md:py-24">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#01A6E4]/5 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-[#2B426A]/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#01A6E4]/20 bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#01A6E4] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#01A6E4]" />
              Our Collection
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#2B426A] sm:text-4xl lg:text-5xl">
              Featured Products
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
              Discover our handpicked collection of quality
              products, carefully selected for your everyday needs.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#2B426A]/10 bg-white px-5 py-3 text-sm font-bold text-[#2B426A] shadow-sm transition hover:border-[#01A6E4] hover:bg-[#01A6E4] hover:text-white"
          >
            Explore All
            <FiArrowRight size={18} />
          </Link>
        </div>

        {/* Error Message */}
        {error && !isLoading && (
          <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => {
                dispatch(clearProductError());
                void dispatch(fetchProducts());
              }}
              className="mt-3 font-bold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse overflow-hidden rounded-3xl border border-gray-100 bg-white"
                >
                  <div className="aspect-[4/3] bg-gray-100" />

                  <div className="space-y-4 p-6">
                    <div className="h-5 w-3/4 rounded-lg bg-gray-100" />
                    <div className="h-7 w-1/2 rounded-lg bg-gray-100" />
                    <div className="h-12 rounded-xl bg-gray-100" />
                    <div className="h-12 rounded-xl bg-gray-100" />
                  </div>
                </div>
              ))
            : featuredProducts.map((product) => (
                <FeaturedProductCard
                  key={product.id}
                  product={{
                    id: product.id,
                    name: product.name,
                    image: product.image,
                    price: Number(product.price),
                    stock: product.stock,
                  }}
                />
              ))}
        </div>

        {/* Empty State */}
        {!isLoading && !error && featuredProducts.length === 0 && (
          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#01A6E4]/10 text-[#01A6E4]">
              <FiPackage size={30} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-[#2B426A]">
              No Featured Products
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              We will add some products here soon.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2B426A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#01A6E4]"
            >
              Browse Products
              <FiArrowRight size={17} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
