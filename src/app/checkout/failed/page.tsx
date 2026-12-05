
"use client";

import Link from "next/link";
import { FiAlertCircle, FiRefreshCw, FiShoppingCart } from "react-icons/fi";

export default function CheckoutFailedPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
          <FiAlertCircle className="h-10 w-10 text-red-600" />
        </div>

        <h1 className="mb-3 text-2xl font-bold text-[#2B426A]">
          Payment Failed
        </h1>

        <p className="mb-8 leading-7 text-gray-600">
          Unfortunately, your payment could not be completed. Please check
          your payment method and try again. If money was deducted, contact
          our support team before making another payment.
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
