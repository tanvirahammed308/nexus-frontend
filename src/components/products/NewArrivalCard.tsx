
"use client";

import Image from "next/image";
import { FiPackage } from "react-icons/fi";

import type { Product } from "@/types/product";

interface NewArrivalCardProps {
  product: Product;
}

export default function NewArrivalCard({
  product,
}: NewArrivalCardProps) {
  return (
    <article className="group overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Product Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-50">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300">
            <FiPackage size={48} />
          </div>
        )}

        {/* New Arrival Badge */}
        <div className="absolute left-4 top-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#01A6E4] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white shadow-md">
            <span className="h-2 w-2 rounded-full bg-white" />
            New Arrival
          </span>
        </div>

        {/* Stock Badge */}
        <div className="absolute right-4 top-4">
          <span
            className={`rounded-full px-3 py-2 text-xs font-bold shadow-sm ${
              product.stock > 0
                ? "bg-white text-green-600"
                : "bg-red-50 text-red-600"
            }`}
          >
            {product.stock > 0 ? "In Stock" : "Out of Stock"}
          </span>
        </div>
      </div>

      {/* Product Information */}
      <div className="p-5 sm:p-6">
        <h3 className="line-clamp-1 text-lg font-bold text-[#2B426A] transition group-hover:text-[#01A6E4]">
          {product.name}
        </h3>

        <p className="mt-3 text-xl font-extrabold text-[#01A6E4]">
          ${Number(product.price).toLocaleString("en-BD")}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
          <span className="text-sm text-gray-500">
            Availability
          </span>

          <span
            className={`text-sm font-semibold ${
              product.stock > 0
                ? "text-green-600"
                : "text-red-500"
            }`}
          >
            {product.stock > 0
              ? `${product.stock} available`
              : "Unavailable"}
          </span>
        </div>
      </div>
    </article>
  );
}
