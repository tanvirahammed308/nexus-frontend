"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  FiArrowLeft,
  FiShoppingBag,
  FiPackage,
  FiRefreshCw,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  fetchProducts,
} from "@/lib/features/products/productSlice";

import type { Product } from "@/types/product";

function ProductImage({
  image,
  name,
}: {
  image?: string | null;
  name: string;
}) {
  const [imageError, setImageError] = useState(false);

  if (!image || imageError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gray-100 text-gray-400">
        <FiPackage size={64} />
      </div>
    );
  }

  return (
    <Image
      src={image}
      alt={name}
      fill
      priority
      unoptimized
      sizes="(max-width: 768px) 100vw, 50vw"
      className="object-contain p-6"
      onError={() => setImageError(true)}
    />
  );
}

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const { products, isLoading, error } = useAppSelector(
    (state) => state.products,
  );

  const product = products.find(
    (item) => String(item.id) === String(params.id),
  );

  useEffect(() => {
    if (products.length === 0) {
      void dispatch(fetchProducts());
    }
  }, [dispatch, products.length]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (isLoading && products.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="mb-8 h-5 w-32 rounded bg-gray-200" />

          <div className="grid gap-10 md:grid-cols-2">
            <div className="h-[420px] rounded-2xl bg-gray-200" />

            <div className="space-y-5">
              <div className="h-8 w-3/4 rounded bg-gray-200" />
              <div className="h-6 w-1/3 rounded bg-gray-200" />
              <div className="h-24 rounded bg-gray-200" />
              <div className="h-12 w-40 rounded bg-gray-200" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-[#01A6E4]">
            <FiPackage size={36} />
          </div>

          <h1 className="text-2xl font-bold text-[#2B426A]">
            Product Not Found
          </h1>

          <p className="mt-3 text-gray-500">
            {error || "The product you are looking for does not exist."}
          </p>

          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => void dispatch(fetchProducts())}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 transition hover:bg-gray-100"
            >
              <FiRefreshCw />
              Try Again
            </button>

            <Link
              href="/products"
              className="rounded-lg bg-[#01A6E4] px-5 py-3 font-semibold text-white transition hover:bg-[#028ac0]"
            >
              View Products
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const inStock = product.stock > 0;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Back Link */}
        <Link
          href="/products"
          className="mb-8 inline-flex items-center gap-2 font-medium text-[#2B426A] transition hover:text-[#01A6E4]"
        >
          <FiArrowLeft />
          Back to Products
        </Link>

        {/* Product Details */}
        <div className="grid gap-8 rounded-2xl bg-white p-5 shadow-sm sm:p-8 md:grid-cols-2 md:gap-12">
          {/* Product Image */}
          <div className="relative min-h-[300px] overflow-hidden rounded-xl bg-gray-50 sm:min-h-[420px]">
            <ProductImage
              image={product.image}
              name={product.name}
            />
          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">
            <div className="mb-4">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                  inStock
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {inStock ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            <h1 className="text-3xl font-bold leading-tight text-[#2B426A] sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-5 text-3xl font-bold text-[#01A6E4]">
              {formatPrice(product.price)}
            </p>

            <div className="my-6 border-t border-gray-100" />

            <div>
              <h2 className="mb-3 text-lg font-semibold text-[#2B426A]">
                Product Description
              </h2>

              <p className="whitespace-pre-line leading-7 text-gray-600">
                {product.description || "No description available."}
              </p>
            </div>

            <div className="mt-6 rounded-lg bg-gray-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Availability</span>

                <span
                  className={`font-semibold ${
                    inStock ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {inStock
                    ? `${product.stock} items available`
                    : "Currently unavailable"}
                </span>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href="/products"
                className="inline-flex w-full items-center justify-center gap-3 rounded-lg bg-[#01A6E4] px-6 py-4 font-semibold text-white transition hover:bg-[#028ac0] sm:w-auto"
              >
                <FiShoppingBag size={20} />
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}