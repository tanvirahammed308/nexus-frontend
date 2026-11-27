
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  FiArrowLeft,
  FiHeart,
  FiShoppingBag,
  FiTrash2,
} from "react-icons/fi";

import Alert from "@/components/ui/Alert";
import AuthGuard from "@/components/auth/AuthGuard";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  fetchWishlist,
  removeFromWishlist,
  type WishlistItem,
} from "@/lib/features/wishlist/wishlistSlice";

type AlertState = {
  type: "success" | "error" | "warning" | "info";
  message: string;
};

export default function WishlistPage() {
  const dispatch = useAppDispatch();

  const { items, loading, saving } = useAppSelector(
    (state) => state.wishlist,
  );

  const [alert, setAlert] = useState<AlertState | null>(null);

  const [deleteItem, setDeleteItem] = useState<WishlistItem | null>(
    null,
  );

  // Automatically hide alert
  useEffect(() => {
    if (!alert) return;

    const timer = setTimeout(() => {
      setAlert(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [alert]);

  // Fetch wishlist
  useEffect(() => {
    dispatch(fetchWishlist())
      .unwrap()
      .catch((error: unknown) => {
        setAlert({
          type: "error",
          message:
            typeof error === "string"
              ? error
              : "Failed to load wishlist.",
        });
      });
  }, [dispatch]);

  // Remove product from wishlist
  const handleRemove = async (productId: number) => {
    try {
      await dispatch(removeFromWishlist(productId)).unwrap();

      setDeleteItem(null);

      setAlert({
        type: "success",
        message: "Product removed from wishlist successfully.",
      });
    } catch (error: unknown) {
      setAlert({
        type: "error",
        message:
          typeof error === "string"
            ? error
            : "Failed to remove product from wishlist.",
      });
    }
  };

  // Format price
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 0,
    }).format(price);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Back to Dashboard */}
          <Link
            href="/user/dashboard"
            className="mb-6 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-[#2B426A] transition hover:border-[#01A6E4] hover:text-[#01A6E4]"
          >
            <FiArrowLeft />
            Back to Dashboard
          </Link>

          {/* Alert */}
          {alert && (
            <div className="mb-5">
              <Alert
                type={alert.type}
                message={alert.message}
                onClose={() => setAlert(null)}
              />
            </div>
          )}

          {/* Header */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#01A6E4]/10 text-[#01A6E4]">
                  <FiHeart size={24} />
                </div>

                <h1 className="text-2xl font-bold text-[#2B426A] sm:text-3xl">
                  My Wishlist
                </h1>
              </div>

              <p className="text-sm text-gray-500">
                Keep your favorite products in one place.
              </p>
            </div>

            {!loading && items.length > 0 && (
              <div className="rounded-lg bg-white px-4 py-3 shadow-sm">
                <p className="text-sm text-gray-500">
                  Wishlist Items
                </p>

                <p className="text-xl font-bold text-[#2B426A]">
                  {items.length}
                </p>
              </div>
            )}
          </div>

          {/* Loading */}
          {loading && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-xl border border-gray-100 bg-white p-4"
                >
                  <div className="h-48 rounded-lg bg-gray-200" />
                  <div className="mt-4 h-4 w-3/4 rounded bg-gray-200" />
                  <div className="mt-3 h-4 w-1/3 rounded bg-gray-200" />
                  <div className="mt-5 h-10 rounded-lg bg-gray-200" />
                </div>
              ))}
            </div>
          )}

          {/* Empty Wishlist */}
          {!loading && items.length === 0 && (
            <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#01A6E4]/10 text-[#01A6E4]">
                <FiHeart size={36} />
              </div>

              <h2 className="text-xl font-semibold text-[#2B426A]">
                Your wishlist is empty
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                You haven&apos;t added any products to your wishlist
                yet. Explore our products and save your favorites here.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#01A6E4] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#008fc7]"
              >
                <FiShoppingBag />
                Explore Products
              </Link>
            </div>
          )}

          {/* Wishlist Products */}
          {!loading && items.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="group overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {/* Product Image */}
                  <Link
                    href={`/products/${item.product.id}`}
                    className="relative flex h-52 items-center justify-center overflow-hidden bg-gray-50 p-4"
                  >
                    {item.product.image ? (
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        width={400}
                        height={400}
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-300">
                        <FiShoppingBag size={48} />
                      </div>
                    )}

                    <span className="absolute right-3 top-3 rounded-full bg-white p-2 text-red-500 shadow-sm">
                      <FiHeart size={17} fill="currentColor" />
                    </span>
                  </Link>

                  {/* Product Info */}
                  <div className="p-4">
                    <Link href={`/products/${item.product.id}`}>
                      <h2 className="line-clamp-1 font-semibold text-[#2B426A] transition hover:text-[#01A6E4]">
                        {item.product.name}
                      </h2>
                    </Link>

                    {item.product.description && (
                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                        {item.product.description}
                      </p>
                    )}

                    <p className="mt-3 text-lg font-bold text-[#01A6E4]">
                      {formatPrice(item.product.price)}
                    </p>

                    <div className="mt-4 flex gap-2">
                      <Link
                        href={`/products/${item.product.id}`}
                        className="flex flex-1 items-center justify-center rounded-lg bg-[#01A6E4] px-3 py-2.5 text-sm font-medium text-white transition hover:bg-[#008fc7]"
                      >
                        View Product
                      </Link>

                      <button
                        type="button"
                        onClick={() => setDeleteItem(item)}
                        disabled={saving}
                        aria-label={`Remove ${item.product.name} from wishlist`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-100 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <FiTrash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        {deleteItem && (
          <div
            className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/50 px-4"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !saving) {
                setDeleteItem(null);
              }
            }}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="wishlist-delete-title"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                <FiTrash2 size={22} />
              </div>

              <h2
                id="wishlist-delete-title"
                className="text-lg font-bold text-[#2B426A]"
              >
                Remove from Wishlist?
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Are you sure you want to remove{" "}
                <span className="font-semibold text-gray-700">
                  {deleteItem.product.name}
                </span>{" "}
                from your wishlist?
              </p>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setDeleteItem(null)}
                  disabled={saving}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => handleRemove(deleteItem.productId)}
                  disabled={saving}
                  className="rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Removing..." : "Remove"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
