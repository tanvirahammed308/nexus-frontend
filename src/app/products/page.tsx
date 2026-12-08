
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import {
  FiSearch,
  FiShoppingBag,
  FiShoppingCart,
  FiPackage,
  FiArrowRight,
  FiRefreshCw,
  FiX,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  fetchProducts,
  clearProductError,
} from "@/lib/features/products/productSlice";

import { fetchCategories } from "@/lib/features/categories/categorySlice";
import { addToCart } from "@/lib/features/cart/cartSlice";

import Alert from "@/components/ui/Alert";

import type { Product } from "@/types/product";
import type { Category } from "@/types/category";

// -------------------- Types --------------------

type AlertType = "success" | "error" | "warning" | "info";

interface AlertState {
  type: AlertType;
  message: string;
}

type ProductWithCategory = Product & {
  categoryId?: string | number | null;
  category?: {
    id: string | number;
    name?: string;
  } | null;
};

// -------------------- Product Image --------------------

function ProductImage({
  src,
  alt,
}: {
  src: string | null | undefined;
  alt: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gray-50 text-gray-300">
        <FiPackage size={48} />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
      onError={() => setHasError(true)}
      className="object-cover transition duration-500 group-hover:scale-105"
    />
  );
}

// -------------------- Products Page Content --------------------

function ProductsPageContent() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL is the single source of truth for search.
  const search = searchParams.get("search") ?? "";

  const { products, isLoading, error } = useAppSelector(
    (state) => state.products,
  );

  const { categories } = useAppSelector(
    (state) => state.categories,
  );

  const isAuthenticated = useAppSelector(
    (state) => state.auth.isAuthenticated,
  );

  // -------------------- States --------------------

  const [alert, setAlert] = useState<AlertState | null>(null);

  const [sortBy, setSortBy] = useState("latest");
  const [stockFilter, setStockFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);

  // -------------------- Alert --------------------

  function showAlert(type: AlertType, message: string) {
    setAlert({ type, message });
  }

  useEffect(() => {
    if (!alert) return;

    const timer = setTimeout(() => {
      setAlert(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [alert]);

  // -------------------- Fetch Data --------------------

  useEffect(() => {
    void dispatch(fetchProducts());
    void dispatch(fetchCategories());
  }, [dispatch]);

  // -------------------- Search --------------------

  function updateSearch(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    const trimmedValue = value.trim();

    if (trimmedValue) {
      params.set("search", trimmedValue);
    } else {
      params.delete("search");
    }

    const queryString = params.toString();

    router.replace(
      queryString ? `/products?${queryString}` : "/products",
      { scroll: false },
    );

    setCurrentPage(1);
  }

  // -------------------- Add To Cart --------------------

  function handleAddToCart(product: Product) {
    if (!isAuthenticated) {
      showAlert(
        "warning",
        "Please login first to add products to your cart.",
      );
      return;
    }

    if (product.stock <= 0) {
      showAlert("error", "This product is out of stock.");
      return;
    }

    dispatch(
      addToCart({
        productId: String(product.id),
        name: product.name,
        image: product.image ?? "",
        price: Number(product.price),
        stock: Number(product.stock),
        quantity: 1,
      }),
    );

    showAlert("success", "Product added to cart!");
  }

  // -------------------- Filter & Sort --------------------

  const filteredProducts = useMemo(() => {
    let result = [...products] as ProductWithCategory[];

    // Search
    const searchValue = search.trim().toLowerCase();

    if (searchValue) {
      result = result.filter((product) => {
        const name = product.name?.toLowerCase() ?? "";
        const description =
          product.description?.toLowerCase() ?? "";

        return (
          name.includes(searchValue) ||
          description.includes(searchValue)
        );
      });
    }

    // Category Filter
    if (categoryFilter !== "all") {
      result = result.filter((product) => {
        const productCategoryId =
          product.categoryId ?? product.category?.id;

        return (
          productCategoryId !== undefined &&
          productCategoryId !== null &&
          String(productCategoryId) === categoryFilter
        );
      });
    }

    // Stock Filter
    if (stockFilter === "in-stock") {
      result = result.filter((product) => product.stock > 0);
    }

    if (stockFilter === "out-of-stock") {
      result = result.filter((product) => product.stock <= 0);
    }

    // Sorting
    if (sortBy === "price-low") {
      result.sort(
        (a, b) => Number(a.price) - Number(b.price),
      );
    }

    if (sortBy === "price-high") {
      result.sort(
        (a, b) => Number(b.price) - Number(a.price),
      );
    }

    if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, search, categoryFilter, stockFilter, sortBy]);

  // -------------------- Pagination --------------------

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / itemsPerPage),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const startIndex =
      (safeCurrentPage - 1) * itemsPerPage;

    return filteredProducts.slice(
      startIndex,
      startIndex + itemsPerPage,
    );
  }, [filteredProducts, safeCurrentPage, itemsPerPage]);

  const startItem =
    filteredProducts.length === 0
      ? 0
      : (safeCurrentPage - 1) * itemsPerPage + 1;

  const endItem = Math.min(
    safeCurrentPage * itemsPerPage,
    filteredProducts.length,
  );

  const pageNumbers = useMemo(
    () =>
      Array.from(
        { length: totalPages },
        (_, index) => index + 1,
      ),
    [totalPages],
  );

  // -------------------- Refresh --------------------

  async function handleRefresh() {
    dispatch(clearProductError());
    await dispatch(fetchProducts());
    setCurrentPage(1);
  }

  // -------------------- Clear Filters --------------------

  function handleClearFilters() {
    setSortBy("latest");
    setStockFilter("all");
    setCategoryFilter("all");
    setCurrentPage(1);

    router.replace("/products", { scroll: false });
  }

  // -------------------- UI --------------------

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Alert */}

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Page Header */}

      <section className="bg-[#2B426A] py-14 text-white md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-sky-300">
            NexaCart Collection
          </p>

          <h1 className="text-3xl font-bold md:text-5xl">
            Explore Our Products
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-200 md:text-base">
            Discover quality products at great prices. Find exactly
            what you are looking for.
          </p>

          <div className="mt-6 flex items-center gap-2 text-sm text-gray-200">
            <Link href="/" className="transition hover:text-sky-300">
              Home
            </Link>

            <span>/</span>

            <span className="text-sky-300">Products</span>
          </div>
        </div>
      </section>

      {/* Products Section */}

      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Search and Filters */}

          <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

              {/* Search */}

              <div className="relative w-full lg:max-w-md">
                <FiSearch
                  size={20}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    updateSearch(event.target.value)
                  }
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-10 text-sm outline-none transition focus:border-[#01A6E4] focus:bg-white"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => updateSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    <FiX size={18} />
                  </button>
                )}
              </div>

              {/* Filters */}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

                {/* Category */}

                <select
                  value={categoryFilter}
                  onChange={(event) => {
                    setCategoryFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-[#01A6E4]"
                >
                  <option value="all">All Categories</option>

                  {categories.map((category: Category) => (
                    <option
                      key={category.id}
                      value={String(category.id)}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>

                {/* Stock */}

                <select
                  value={stockFilter}
                  onChange={(event) => {
                    setStockFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-[#01A6E4]"
                >
                  <option value="all">All Products</option>
                  <option value="in-stock">In Stock</option>
                  <option value="out-of-stock">Out of Stock</option>
                </select>

                {/* Sorting */}

                <select
                  value={sortBy}
                  onChange={(event) => {
                    setSortBy(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-[#01A6E4]"
                >
                  <option value="latest">Latest Products</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Products Heading */}

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#2B426A] md:text-2xl">
                {search.trim()
                  ? `Search Results for "${search}"`
                  : "All Products"}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {isLoading
                  ? "Loading products..."
                  : `Showing ${startItem}-${endItem} of ${filteredProducts.length} products`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-[#2B426A] transition hover:border-[#01A6E4] hover:text-[#01A6E4] disabled:opacity-50"
            >
              <FiRefreshCw
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Error */}

          {error && !isLoading && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              <p>{error}</p>

              <button
                type="button"
                onClick={() => {
                  dispatch(clearProductError());
                  void dispatch(fetchProducts());
                }}
                className="mt-2 font-semibold underline"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Loading */}

          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-white"
                >
                  <div className="h-64 bg-gray-100" />

                  <div className="space-y-3 p-5">
                    <div className="h-4 w-3/4 rounded bg-gray-100" />
                    <div className="h-4 w-1/3 rounded bg-gray-100" />
                    <div className="h-11 rounded-lg bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : paginatedProducts.length > 0 ? (
            <>
              {/* Product Grid */}

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {paginatedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:border-[#01A6E4]/30 hover:shadow-xl"
                  >
                    {/* Image */}

                    <Link
                      href={`/products/${product.id}`}
                      className="relative block h-64 overflow-hidden bg-gray-50"
                    >
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                      />

                      <span className="absolute left-3 top-3 rounded-full bg-[#01A6E4] px-3 py-1 text-xs font-semibold text-white">
                        Product
                      </span>

                      {product.stock <= 0 && (
                        <span className="absolute bottom-3 left-3 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
                          Out of Stock
                        </span>
                      )}
                    </Link>

                    {/* Details */}

                    <div className="p-5">
                      <Link href={`/products/${product.id}`}>
                        <h3 className="line-clamp-1 text-base font-semibold text-[#2B426A] transition hover:text-[#01A6E4]">
                          {product.name}
                        </h3>
                      </Link>

                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                        {product.description}
                      </p>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <p className="text-xl font-bold text-[#01A6E4]">
                          {Number(product.price).toLocaleString("en-BD")}
                        </p>

                        <span
                          className={`text-xs font-medium ${
                            product.stock > 0
                              ? "text-green-600"
                              : "text-red-500"
                          }`}
                        >
                          {product.stock > 0
                            ? `${product.stock} in stock`
                            : "Unavailable"}
                        </span>
                      </div>

                      {/* Add to Cart */}

                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock <= 0}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#01A6E4] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2B426A] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <FiShoppingCart size={17} />

                        {product.stock <= 0
                          ? "Out of Stock"
                          : "Add to Cart"}
                      </button>

                      {/* View Product */}

                      <Link
                        href={`/products/${product.id}`}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#2B426A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#01A6E4]"
                      >
                        <FiShoppingBag size={17} />
                        View Product
                        <FiArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}

              <div className="mt-10 flex flex-col gap-4 border-t border-gray-200 pt-6 sm:flex-row sm:items-center sm:justify-between">

                {/* Items Per Page */}

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <label htmlFor="itemsPerPage">Show:</label>

                  <select
                    id="itemsPerPage"
                    value={itemsPerPage}
                    onChange={(event) => {
                      setItemsPerPage(Number(event.target.value));
                      setCurrentPage(1);
                    }}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#01A6E4]"
                  >
                    <option value={8}>8</option>
                    <option value={12}>12</option>
                    <option value={16}>16</option>
                    <option value={24}>24</option>
                  </select>

                  <span>per page</span>
                </div>

                {/* Pagination Buttons */}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    disabled={safeCurrentPage === 1}
                    className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <FiChevronLeft size={16} />
                    Previous
                  </button>

                  {pageNumbers.map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      aria-label={`Go to page ${page}`}
                      aria-current={
                        safeCurrentPage === page ? "page" : undefined
                      }
                      className={`h-9 min-w-9 rounded-lg px-3 text-sm font-medium transition ${
                        safeCurrentPage === page
                          ? "bg-[#01A6E4] text-white"
                          : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) =>
                        Math.min(totalPages, page + 1),
                      )
                    }
                    disabled={safeCurrentPage === totalPages}
                    className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <FiChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Empty State */

            <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
              <FiPackage
                size={48}
                className="mx-auto mb-4 text-gray-300"
              />

              <h3 className="text-xl font-bold text-[#2B426A]">
                No Products Found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                We couldn&apos;t find any products matching your filters.
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#01A6E4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2B426A]"
              >
                <FiX size={17} />
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

// -------------------- Products Page Wrapper --------------------

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#01A6E4]" />

            <p className="text-sm font-medium text-[#2B426A]">
              Loading products...
            </p>
          </div>
        </main>
      }
    >
      <ProductsPageContent />
    </Suspense>
  );
}
