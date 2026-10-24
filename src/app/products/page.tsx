
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import Link from "next/link";
import axios from "axios";
import { motion, useReducedMotion } from "motion/react";
import {
  FaArrowRight,
  FaBoxOpen,
  FaMagnifyingGlass,
  FaRotateRight,
  FaSliders,
  FaXmark,
} from "react-icons/fa6";

import { getProducts, type Product } from "@/lib/api";
import ProductCard from "@/components/ProductCart";

type SortOption = "featured" | "price-low" | "price-high" | "name";

function getCategoryName(product: Product): string {
  if (typeof product.category === "string") {
    return product.category;
  }

  return product.category?.name ?? "";
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortOption>("featured");
  const [stockOnly, setStockOnly] = useState(false);

  const [isPending, startTransition] = useTransition();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  const reduceMotion = useReducedMotion();

  const loadProducts = useCallback(async () => {
    try {
      const result = await getProducts();

      startTransition(() => {
        setProducts(result);
        setError("");
        setHasLoaded(true);
        setIsRefreshing(false);
      });
    } catch (err: unknown) {
      const message = axios.isAxiosError(err)
        ? typeof err.response?.data?.message === "string"
          ? err.response.data.message
          : "Unable to load products. Please try again."
        : "Something went wrong while loading products.";

      startTransition(() => {
        setError(message);
        setHasLoaded(true);
        setIsRefreshing(false);
      });
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitialProducts() {
      try {
        const result = await getProducts();

        if (!active) return;

        startTransition(() => {
          setProducts(result);
          setError("");
          setHasLoaded(true);
        });
      } catch (err: unknown) {
        if (!active) return;

        const message = axios.isAxiosError(err)
          ? typeof err.response?.data?.message === "string"
            ? err.response.data.message
            : "Unable to load products. Please try again."
          : "Something went wrong while loading products.";

        startTransition(() => {
          setError(message);
          setHasLoaded(true);
        });
      }
    }

    void fetchInitialProducts();

    return () => {
      active = false;
    };
  }, []);

  function refreshProducts() {
    setIsRefreshing(true);
    setError("");
    void loadProducts();
  }

  const loading = !hasLoaded || isPending || isRefreshing;

  const categories = useMemo(() => {
    return [
      ...new Set(
        products
          .map(getCategoryName)
          .filter((name) => name.trim().length > 0)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const searchTerm = search.trim().toLowerCase();

    if (searchTerm) {
      result = result.filter((product) => {
        const name = product.name.toLowerCase();
        const description = product.description?.toLowerCase() ?? "";

        return (
          name.includes(searchTerm) ||
          description.includes(searchTerm)
        );
      });
    }

    if (category !== "all") {
      result = result.filter(
        (product) => getCategoryName(product) === category
      );
    }

    if (stockOnly) {
      result = result.filter(
        (product) => Number(product.stock) > 0
      );
    }

    switch (sort) {
      case "price-low":
        result.sort(
          (a, b) => Number(a.price) - Number(b.price)
        );
        break;

      case "price-high":
        result.sort(
          (a, b) => Number(b.price) - Number(a.price)
        );
        break;

      case "name":
        result.sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        break;

      default:
        break;
    }

    return result;
  }, [products, search, category, sort, stockOnly]);

  const hasFilters =
    search.trim() !== "" ||
    category !== "all" ||
    stockOnly ||
    sort !== "featured";

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setSort("featured");
    setStockOnly(false);
  }

  return (
    <main className="min-h-screen bg-[#fbfdff]">
      {/* Page header */}
      <section className="relative overflow-hidden bg-[#2B426A] px-4 py-14 text-white sm:px-6 sm:py-20 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#01A6E4]/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.45 }}
          >
            <div className="flex items-center gap-2 text-sm text-white/60">
              <Link href="/" className="hover:text-white">
                Home
              </Link>
              <FaArrowRight size={10} />
              <span className="text-[#01A6E4]">Products</span>
            </div>

            <p className="mt-7 text-sm font-bold uppercase tracking-[0.2em] text-[#01A6E4]">
              Discover your favorites
            </p>

            <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Explore Our Products
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
              Find products for your everyday needs. Search our
              collection and discover your next favorite item.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Products content */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Search and filters */}
        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <FaMagnifyingGlass
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />

              <label htmlFor="product-search" className="sr-only">
                Search products
              </label>

              <input
                id="product-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by product name or description..."
                className="w-full rounded-xl border border-slate-200 bg-[#fbfdff] py-3.5 pl-11 pr-4 text-sm text-[#2B426A] outline-none transition focus:border-[#01A6E4] focus:ring-4 focus:ring-[#01A6E4]/10"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto lg:min-w-[380px]">
              <div className="relative">
                <FaSliders
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#01A6E4]"
                  size={14}
                />

                <label htmlFor="product-category" className="sr-only">
                  Filter by category
                </label>

                <select
                  id="product-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  disabled={categories.length === 0}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3.5 pl-9 pr-3 text-sm text-[#2B426A] outline-none focus:border-[#01A6E4] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <option value="all">All categories</option>

                  {categories.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="product-sort" className="sr-only">
                  Sort products
                </label>

                <select
                  id="product-sort"
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as SortOption)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3.5 text-sm text-[#2B426A] outline-none focus:border-[#01A6E4]"
                >
                  <option value="featured">Default order</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={stockOnly}
                onChange={(event) => setStockOnly(event.target.checked)}
                className="h-4 w-4 accent-[#01A6E4]"
              />
              Show in-stock products only
            </label>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 self-start text-sm font-semibold text-[#01A6E4] hover:text-[#2B426A] sm:self-auto"
              >
                <FaXmark />
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Results heading */}
        <div className="mb-6 mt-10 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-[#2B426A]">
              {category === "all" ? "All Products" : category}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {loading
                ? "Loading products..."
                : `${filteredProducts.length} ${
                    filteredProducts.length === 1 ? "product" : "products"
                  } found`}
            </p>
          </div>

          <button
            type="button"
            onClick={refreshProducts}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#2B426A] transition hover:border-[#01A6E4] hover:text-[#01A6E4] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaRotateRight />
            Refresh
          </button>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-2xl border border-slate-100 bg-white p-4"
              >
                <div className="aspect-[4/3] rounded-xl bg-slate-100" />
                <div className="mt-5 h-4 w-3/4 rounded bg-slate-100" />
                <div className="mt-3 h-4 w-1/2 rounded bg-slate-100" />
                <div className="mt-5 h-8 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-100 bg-red-50 px-6 py-12 text-center"
          >
            <h3 className="text-xl font-bold text-red-700">
              Unable to load products
            </h3>

            <p className="mt-3 text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={refreshProducts}
              className="mt-6 rounded-xl bg-[#2B426A] px-6 py-3 font-semibold text-white hover:bg-[#01A6E4]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Product grid */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
              />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
            <FaBoxOpen
              className="mx-auto text-[#01A6E4]"
              size={42}
            />

            <h3 className="mt-5 text-xl font-bold text-[#2B426A]">
              {products.length === 0
                ? "No products available"
                : "No matching products"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {products.length === 0
                ? "Our product collection is currently empty. Please check back later."
                : "Try another search term or clear your filters to see more products."}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-xl bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#2B426A]"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
