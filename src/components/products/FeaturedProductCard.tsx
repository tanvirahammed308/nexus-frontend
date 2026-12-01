
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  FiHeart,
  FiShoppingCart,
  FiArrowUpRight,
  FiPackage,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import { addToCart } from "@/lib/features/cart/cartSlice";
import { addToWishlist } from "@/lib/features/wishlist/wishlistSlice";
import Alert from "@/components/ui/Alert";

type AlertType = "success" | "error" | "warning" | "info";

interface FeaturedProductCardProps {
  product: {
    id: string | number;
    name: string;
    image: string | null;
    price: number;
    stock: number;
  };
}

interface AlertState {
  type: AlertType;
  message: string;
}

export default function FeaturedProductCard({
  product,
}: FeaturedProductCardProps) {
  const dispatch = useAppDispatch();

 

const isAuthenticated = useAppSelector(
  (state) => state.auth.isAuthenticated,
);

  const [imageError, setImageError] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  

  const productId = String(product.id);
  const isOutOfStock = product.stock <= 0;

  const [alert, setAlert] = useState<AlertState | null>(null);

useEffect(() => {
  if (!alert) return;

  const timer = setTimeout(() => {
    setAlert(null);
  }, 2500);

  return () => clearTimeout(timer);
}, [alert]);

  function showAlert(type: AlertType, message: string) {
    setAlert({ type, message });
  }

  // Add to Cart
  function handleAddToCart() {
  // User must be logged in
  if (!isAuthenticated) {
    showAlert("warning", "Please login first to add products to your cart.");
    return;
  }

  if (isOutOfStock) {
    showAlert("error", "This product is out of stock.");
    return;
  }

  dispatch(
    addToCart({
      productId,
      name: product.name,
      image: product.image ?? "",
      price: Number(product.price),
      stock: product.stock,
      quantity: 1,
    }),
  );

  showAlert("success", "Product added to cart!");
}

  // Add to Wishlist
  async function handleAddToWishlist() {
    const numericProductId = Number(product.id);

    if (!Number.isInteger(numericProductId)) {
      showAlert("error", "Invalid product ID.");
      return;
    }

    setWishlistLoading(true);

    try {
      await dispatch(addToWishlist(numericProductId)).unwrap();

      showAlert("success", "Added to your wishlist!");
    } catch (error: unknown) {
      const errorMessage =
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "Could not add product to wishlist.";

      showAlert("error", errorMessage);
    } finally {
      setWishlistLoading(false);
    }
  }

  return (
    <>
      {/* Custom Alert */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#01A6E4]/30 hover:shadow-[0_20px_50px_rgba(43,66,106,0.12)]">
        {/* Product Image */}
        <div className="relative overflow-hidden bg-[#F5F9FC]">
          <Link
            href={`/products/${product.id}`}
            className="relative block aspect-[4/3] overflow-hidden"
          >
            {product.image && !imageError ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                onError={() => setImageError(true)}
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-300">
                <FiPackage size={56} />
              </div>
            )}
          </Link>

          {/* Featured Badge */}
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-[#01A6E4] shadow-sm backdrop-blur">
            Featured
          </span>

          {/* Wishlist Love Icon */}
          <button
            type="button"
            onClick={() => void handleAddToWishlist()}
            disabled={wishlistLoading}
            aria-label="Add to wishlist"
            title="Add to wishlist"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#2B426A] shadow-sm transition-all hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiHeart
              size={18}
              className={wishlistLoading ? "animate-pulse" : ""}
            />
          </button>

          {/* Stock Badge */}
          <div className="absolute bottom-4 left-4">
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur ${
                isOutOfStock
                  ? "bg-red-100/95 text-red-600"
                  : "bg-green-100/95 text-green-700"
              }`}
            >
              {isOutOfStock
                ? "Out of Stock"
                : `${product.stock} Available`}
            </span>
          </div>
        </div>

        {/* Product Content */}
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <Link href={`/products/${product.id}`}>
            <h3 className="line-clamp-2 min-h-[48px] text-lg font-bold leading-6 text-[#2B426A] transition-colors group-hover:text-[#01A6E4]">
              {product.name}
            </h3>
          </Link>

          {/* Price */}
          <div className="mt-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-400">
                Price
              </p>

              <p className="mt-1 text-2xl font-extrabold tracking-tight text-[#01A6E4]">
                {Number(product.price).toLocaleString("en-BD")}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#01A6E4]/10 text-[#01A6E4] transition group-hover:bg-[#01A6E4] group-hover:text-white">
              <FiShoppingCart size={20} />
            </div>
          </div>

          {/* Add to Cart */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            aria-label="Add to cart"
            title="Add to cart"
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2B426A] text-white transition-all duration-300 hover:bg-[#01A6E4] hover:shadow-lg hover:shadow-[#01A6E4]/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiShoppingCart size={20} />

            <span className="text-sm font-bold">
              {isOutOfStock ? "Out of Stock" : "Add to Cart"}
            </span>
          </button>

          {/* View Product */}
          <Link
            href={`/products/${product.id}`}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-[#2B426A] transition hover:border-[#01A6E4] hover:text-[#01A6E4]"
          >
            View Details
            <FiArrowUpRight size={17} />
          </Link>
        </div>
      </article>
    </>
  );
}
