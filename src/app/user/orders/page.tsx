
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FiPackage,
  FiEye,
  FiShoppingBag,
  FiArrowLeft,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchMyOrders } from "@/lib/features/orders/orderSlice";
import AuthGuard from "@/components/auth/AuthGuard";

const ITEMS_PER_PAGE = 5;

const getStatusStyle = (status: string): string => {
  switch (status.toLowerCase()) {
    case "pending":
      return "bg-yellow-100 text-yellow-700";
    case "processing":
      return "bg-blue-100 text-blue-700";
    case "shipped":
      return "bg-purple-100 text-purple-700";
    case "delivered":
      return "bg-green-100 text-green-700";
    case "cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function MyOrdersPage() {
  const dispatch = useAppDispatch();

  const { orders, isLoading, error } = useAppSelector(
    (state) => state.orders,
  );

  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  const totalPages = Math.ceil(orders.length / ITEMS_PER_PAGE);

  const currentOrders = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

    return orders.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [orders, currentPage]);

  const handleRetry = () => {
    dispatch(fetchMyOrders());
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const startItem =
    orders.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;

  const endItem = Math.min(
    currentPage * ITEMS_PER_PAGE,
    orders.length,
  );

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Header */}
          <div className="mb-8">
            <div className="mb-8 flex flex-wrap justify-between gap-3">
              <Link
                href="/user/dashboard"
                className="inline-flex items-center gap-2 rounded-lg border border-[#01A6E4] px-5 py-3 text-sm font-semibold text-[#01A6E4] transition hover:bg-[#01A6E4] hover:text-white"
              >
                <FiArrowLeft />
                Back to Dashboard
              </Link>

              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-lg bg-[#01A6E4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#008FC5]"
              >
                <FiShoppingBag />
                Continue Shopping
              </Link>
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#2B426A] sm:text-3xl">
                My Orders
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Track and manage your orders.
              </p>
            </div>
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="rounded-xl bg-white p-12 text-center shadow-sm">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#01A6E4]" />

              <p className="mt-4 text-gray-500">
                Loading your orders...
              </p>
            </div>
          )}

          {/* Error */}
          {!isLoading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="font-medium text-red-600">{error}</p>

              <button
                type="button"
                onClick={handleRetry}
                className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty Orders */}
          {!isLoading && !error && orders.length === 0 && (
            <div className="rounded-xl bg-white px-6 py-16 text-center shadow-sm">
              <FiPackage className="mx-auto text-6xl text-gray-300" />

              <h2 className="mt-5 text-xl font-bold text-[#2B426A]">
                No Orders Yet
              </h2>

              <p className="mt-2 text-gray-500">
                You have not placed any orders yet.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#008FC5]"
              >
                <FiShoppingBag />
                Start Shopping
              </Link>
            </div>
          )}

          {/* Orders Table */}
          {!isLoading && !error && orders.length > 0 && (
            <div className="overflow-hidden rounded-xl bg-white shadow-sm">
              <div className="border-b border-gray-100 px-6 py-5">
                <h2 className="font-bold text-[#2B426A]">
                  Order History
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Total {orders.length} orders found
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left">
                  <thead className="bg-gray-50 text-sm text-gray-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">
                        Order ID
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Date
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Total
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Status
                      </th>

                      <th className="px-6 py-4 text-center font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {currentOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-6 py-5 font-semibold text-[#2B426A]">
                          #{order.id}
                        </td>

                        <td className="px-6 py-5 text-sm text-gray-600">
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-BD",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </td>

                        <td className="px-6 py-5 font-semibold text-gray-700">
                          ${order.total.toLocaleString("en-BD")}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                              order.status,
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-center">
                          <Link
                            href={`/user/orders/${order.id}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#01A6E4] px-4 py-2 text-sm font-semibold text-[#01A6E4] transition hover:bg-[#01A6E4] hover:text-white"
                          >
                            <FiEye />
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 px-6 py-5 sm:flex-row">
                  <p className="text-sm text-gray-500">
                    Showing{" "}
                    <span className="font-semibold text-[#2B426A]">
                      {startItem}-{endItem}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-[#2B426A]">
                      {orders.length}
                    </span>{" "}
                    orders
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {/* Previous */}
                    <button
                      type="button"
                      onClick={() =>
                        handlePageChange(currentPage - 1)
                      }
                      disabled={currentPage === 1}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-[#01A6E4] hover:text-[#01A6E4] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <FiChevronLeft />
                      <span>Previous</span>
                    </button>

                    {/* Page Numbers */}
                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1,
                    ).map((page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => handlePageChange(page)}
                        aria-current={
                          currentPage === page ? "page" : undefined
                        }
                        className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${
                          currentPage === page
                            ? "bg-[#01A6E4] text-white"
                            : "border border-gray-200 text-gray-600 hover:border-[#01A6E4] hover:text-[#01A6E4]"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    {/* Next */}
                    <button
                      type="button"
                      onClick={() =>
                        handlePageChange(currentPage + 1)
                      }
                      disabled={currentPage === totalPages}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-[#01A6E4] hover:text-[#01A6E4] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span>Next</span>
                      <FiChevronRight />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
