
"use client";

import Link from "next/link";
import { FiArrowLeft, FiRefreshCw, FiShoppingCart } from "react-icons/fi";

export default function CheckoutCancelPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
          <FiArrowLeft className="h-10 w-10 text-amber-600" />
        </div>

        <h1 className="mb-3 text-2xl font-bold text-[#2B426A]">
          Payment Cancelled
        </h1>

        <p className="mb-8 leading-7 text-gray-600">
          You cancelled the payment process. No payment confirmation has been
          received. Your cart items are still available, so you can try again
          whenever you&apos;re ready.
        </p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/checkout"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#028fc4]"
          >
            <FiRefreshCw />
            Try Again
          </Link>

          <Link
            href="/cart"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-6 py-3 font-semibold text-[#2B426A] transition hover:bg-gray-50"
          >
            <FiShoppingCart />
            Back to Cart
          </Link>
        </div>
      </div>
    </main>
  );
}
