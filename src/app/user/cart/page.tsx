
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  FiArrowLeft,
  FiArrowRight,
  FiShoppingCart,
  FiPlus,
  FiMinus,
  FiTrash2,
  FiPackage,
  FiShoppingBag,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  removeFromCart,
  updateCartQuantity,
  clearCart,
} from "@/lib/features/cart/cartSlice";

import Alert from "@/components/ui/Alert";

const ITEMS_PER_PAGE = 4;

type AlertVariant = "success" | "error" | "warning" | "info";

interface AlertState {
  type: AlertVariant;
  message: string;
}

export default function CartPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  // Redux state
  const cartItems = useAppSelector((state) => state.cart.items);

  const { isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth
  );

  // Local state
  const [currentPage, setCurrentPage] = useState(1);
  const [alert, setAlert] = useState<AlertState | null>(null);

  // Authentication protection
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?redirect=/cart");
    }
  }, [isLoading, isAuthenticated, router]);

  // Calculate subtotal
  const subtotal = useMemo(() => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }, [cartItems]);

  // Calculate total quantity
  const totalItems = useMemo(() => {
    return cartItems.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }, [cartItems]);

  // Pagination
  const totalPages = Math.ceil(cartItems.length / ITEMS_PER_PAGE);

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(1, totalPages)
  );

  const displayedItems = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;

    return cartItems.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
  }, [cartItems, safeCurrentPage]);

  // Format price
  const formatPrice = (price: number) => {
    return price.toLocaleString("en-US");
  };

  // Increase quantity
  const handleIncrease = (
    productId: string,
    quantity: number,
    stock: number
  ) => {
    if (quantity >= stock) {
      setAlert({
        type: "warning",
        message: "You cannot add more than the available stock.",
      });

      return;
    }

    dispatch(
      updateCartQuantity({
        productId,
        quantity: quantity + 1,
      })
    );
  };

  // Decrease quantity
  const handleDecrease = (
    productId: string,
    quantity: number
  ) => {
    if (quantity <= 1) return;

    dispatch(
      updateCartQuantity({
        productId,
        quantity: quantity - 1,
      })
    );
  };

  // Remove individual product
  const handleRemove = (productId: string) => {
    dispatch(removeFromCart(productId));

    setAlert({
      type: "success",
      message: "Product removed from your cart successfully.",
    });
  };

  // Clear entire cart
  const handleClearCart = () => {
    if (cartItems.length === 0) return;

    dispatch(clearCart());
    setCurrentPage(1);

    setAlert({
      type: "success",
      message: "All products have been removed from your cart!",
    });
  };

  // Authentication loading and redirect state
  if (isLoading || !isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F8FC] px-4">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-[#01A6E4]" />

          <p className="mt-4 text-sm font-medium text-[#2B426A]">
            {isLoading
              ? "Checking authentication..."
              : "Redirecting to login..."}
          </p>
        </div>
      </main>
    );
  }

  // Empty Cart
  if (cartItems.length === 0) {
    return (
      <main className="min-h-screen bg-[#F5F8FC] px-4 py-12 sm:px-6 lg:px-8">
        {alert && (
          <Alert
            type={alert.type}
            message={alert.message}
            onClose={() => setAlert(null)}
          />
        )}

        <div className="mx-auto max-w-4xl">
          {/* Continue Shopping */}
          <Link
            href="/products"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#01A6E4] transition hover:text-[#028CC2]"
          >
            <FiArrowLeft size={17} />
            Continue Shopping
          </Link>

          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm sm:px-12">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-blue-50 text-[#01A6E4]">
              <FiShoppingCart size={42} />
            </div>

            <h1 className="mt-6 text-2xl font-bold text-[#2B426A] sm:text-3xl">
              Your Cart is Empty
            </h1>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
              Looks like you haven&apos;t added anything to your cart yet.
              Explore our products and find something you love.
            </p>

            <Link
              href="/products"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#028CC2]"
            >
              <FiShoppingBag size={18} />
              Explore Products
              <FiArrowRight size={17} />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F8FC] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="mx-auto max-w-7xl">
        {/* Continue Shopping */}
        <div className="mb-6">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#01A6E4] transition hover:text-[#028CC2]"
          >
            <FiArrowLeft size={17} />
            Continue Shopping
          </Link>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#01A6E4]">
                <FiShoppingCart size={25} />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-[#2B426A] sm:text-3xl">
                  Shopping Cart
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  Review your selected products before checkout.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClearCart}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-red-100 bg-white px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-50 sm:self-auto"
            >
              <FiTrash2 size={17} />
              Clear Cart
            </button>
          </div>
        </div>

        {/* Cart Layout */}
        <div className="grid items-start gap-8 lg:grid-cols-3">
          {/* Cart Items */}
          <section className="space-y-5 lg:col-span-2">
            {/* Cart Summary */}
            <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
              <p className="font-semibold text-[#2B426A]">
                Cart Items
                <span className="ml-2 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#01A6E4]">
                  {totalItems}
                </span>
              </p>

              <p className="text-sm text-gray-500">
                {cartItems.length}{" "}
                {cartItems.length === 1 ? "product" : "products"}
              </p>
            </div>

            {/* Product Cards */}
            {displayedItems.map((item) => (
              <div
                key={item.productId}
                className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5"
              >
                <div className="flex flex-col gap-5 sm:flex-row">
                  {/* Product Image */}
                  <Link
                    href={`/products/${item.productId}`}
                    className="group relative flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50 sm:h-36 sm:w-36"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={300}
                        height={300}
                        className="h-full w-full object-contain p-3 transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <FiPackage
                        size={45}
                        className="text-gray-300"
                      />
                    )}
                  </Link>

                  {/* Product Details */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          href={`/products/${item.productId}`}
                          className="line-clamp-2 text-lg font-bold text-[#2B426A] transition hover:text-[#01A6E4]"
                        >
                          {item.name}
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleRemove(item.productId)}
                          className="shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                          aria-label={`Remove ${item.name} from cart`}
                          title="Remove product"
                        >
                          <FiTrash2 size={19} />
                        </button>
                      </div>

                      <p className="mt-2 text-sm text-gray-500">
                        Price:{" "}
                        <span className="font-semibold text-[#2B426A]">
                          {formatPrice(item.price)}
                        </span>
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {item.stock > 0
                          ? `${item.stock} available in stock`
                          : "Out of stock"}
                      </p>
                    </div>

                    {/* Quantity and Total */}
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <p className="mb-2 text-xs font-medium text-gray-500">
                          Quantity
                        </p>

                        <div className="inline-flex items-center overflow-hidden rounded-lg border border-gray-200">
                          <button
                            type="button"
                            onClick={() =>
                              handleDecrease(
                                item.productId,
                                item.quantity
                              )
                            }
                            disabled={item.quantity <= 1}
                            className="flex h-9 w-10 items-center justify-center text-[#2B426A] transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Decrease quantity"
                          >
                            <FiMinus size={15} />
                          </button>

                          <span className="flex h-9 min-w-10 items-center justify-center border-x border-gray-200 px-3 text-sm font-semibold text-[#2B426A]">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              handleIncrease(
                                item.productId,
                                item.quantity,
                                item.stock
                              )
                            }
                            disabled={item.quantity >= item.stock}
                            className="flex h-9 w-10 items-center justify-center text-[#2B426A] transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Increase quantity"
                          >
                            <FiPlus size={15} />
                          </button>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-gray-500">
                          Item Total
                        </p>

                        <p className="mt-1 text-lg font-bold text-[#01A6E4]">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-gray-100 bg-white px-4 py-4 shadow-sm">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={safeCurrentPage === 1}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-[#2B426A] transition hover:border-[#01A6E4] hover:text-[#01A6E4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiChevronLeft size={17} />
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => {
                  const page = index + 1;

                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      aria-current={
                        safeCurrentPage === page ? "page" : undefined
                      }
                      className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-semibold transition ${
                        safeCurrentPage === page
                          ? "bg-[#01A6E4] text-white"
                          : "border border-gray-200 text-[#2B426A] hover:border-[#01A6E4] hover:text-[#01A6E4]"
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  disabled={safeCurrentPage === totalPages}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-[#2B426A] transition hover:border-[#01A6E4] hover:text-[#01A6E4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <FiChevronRight size={17} />
                </button>
              </div>
            )}

            {/* Pagination Info */}
            <p className="text-center text-xs text-gray-400">
              Showing{" "}
              {Math.min(
                (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1,
                cartItems.length
              )}{" "}
              -{" "}
              {Math.min(
                safeCurrentPage * ITEMS_PER_PAGE,
                cartItems.length
              )}{" "}
              of {cartItems.length} products
            </p>
          </section>

          {/* Order Summary */}
          <aside className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#2B426A]">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    Subtotal ({totalItems} items)
                  </span>

                  <span className="font-semibold text-[#2B426A]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Shipping</span>

                  <span className="font-medium text-gray-500">
                    Calculated at checkout
                  </span>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#2B426A]">
                      Total
                    </span>

                    <span className="text-2xl font-bold text-[#01A6E4]">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    Shipping charges will be calculated during checkout.
                  </p>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#01A6E4] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#028CC2]"
              >
                Proceed to Checkout
                <FiArrowRight size={18} />
              </Link>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-400">
                <FiPackage size={16} />
                Secure and convenient shopping
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
