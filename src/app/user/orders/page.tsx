
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FiPackage, FiEye, FiShoppingBag, FiArrowLeft } from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchMyOrders } from "@/lib/features/orders/orderSlice";
import AuthGuard from "@/components/auth/AuthGuard";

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

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  const handleRetry = () => {
    dispatch(fetchMyOrders());
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Header */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                href="/user/dashboard"
                className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#01A6E4]"
              >
                <FiArrowLeft />
                Back to Dashboard
              </Link>

              <h1 className="text-2xl font-bold text-[#2B426A] sm:text-3xl">
                My Orders
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Track and manage your orders.
              </p>
            </div>

            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-lg bg-[#01A6E4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#008FC5]"
            >
              <FiShoppingBag />
              Continue Shopping
            </Link>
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
                    {orders.map((order) => (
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
                          ৳{order.total.toLocaleString("en-BD")}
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
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
