
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FaArrowRight, FaShoppingCart } from "react-icons/fa";
import type { Product } from "@/lib/api";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({
  product,
  index = 0,
}: ProductCardProps) {
  const reduceMotion = useReducedMotion();
  const price = Number(product.price);
  const image = product.image?.trim();
  const inStock = Number(product.stock) > 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
        delay: reduceMotion ? 0 : Math.min(index * 0.06, 0.3),
      }}
      whileHover={reduceMotion ? undefined : { y: -5 }}
      className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#2B426A]/10"
    >
      <Link
        href={`/products/${product.id}`}
        aria-label={`View ${product.name}`}
        className="block"
      >
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-50 p-5">
          {image ? (
            <Image
              src={image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
              className="object-contain p-5 transition-transform duration-500 group-hover:scale-105"
              unoptimized
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#01A6E4]/10 text-[#01A6E4]">
              <FaShoppingCart size={32} />
            </div>
          )}

          <span
            className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
              inStock
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {inStock ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        <div className="p-4 sm:p-5">
          <h3 className="line-clamp-1 font-semibold text-[#2B426A] transition-colors group-hover:text-[#01A6E4]">
            {product.name}
          </h3>

          <p className="mt-2 min-h-10 line-clamp-2 text-sm leading-5 text-slate-500">
            {product.description ||
              "Discover more about this product."}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-lg font-extrabold text-[#2B426A]">
              $
              {Number.isFinite(price)
                ? price.toLocaleString("en-BD")
                : "—"}
            </p>

            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#01A6E4]/10 text-[#01A6E4] transition-colors group-hover:bg-[#01A6E4] group-hover:text-white">
              <FaArrowRight size={13} />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
