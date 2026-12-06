
"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FiArrowLeft,
  FiPackage,
  FiShoppingBag,
  FiCalendar,
  FiMapPin,
  FiCreditCard,
} from "react-icons/fi";

import AuthGuard from "@/components/auth/AuthGuard";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchMyOrders } from "@/lib/features/orders/orderSlice";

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

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const { orders, isLoading, error } = useAppSelector(
    (state) => state.orders,
  );

  const order = useMemo(
    () => orders.find((item) => String(item.id) === params.id),
    [orders, params.id],
  );

  useEffect(() => {
    if (!order) {
      dispatch(fetchMyOrders());
    }
  }, [dispatch, order]);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap justify-between gap-3 mb-8">
                <Link
                  href="/user/orders"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#01A6E4] px-5 py-3 text-sm font-semibold text-[#01A6E4] transition hover:bg-[#01A6E4] hover:text-white"
                >
                  <FiArrowLeft />
                  Back to Orders
                </Link>

                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#01A6E4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#008FC5]"
                >
                  <FiShoppingBag />
                  Continue Shopping
                </Link>
              </div>
          {isLoading && !order && (
            <div className="rounded-xl bg-white p-12 text-center shadow-sm">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#01A6E4]" />
              <p className="mt-4 text-gray-500">
                Loading order details...
              </p>
            </div>
          )}

          {!isLoading && !order && (
            <div className="rounded-xl bg-white px-6 py-16 text-center shadow-sm">
              <FiPackage className="mx-auto text-6xl text-gray-300" />

              <h2 className="mt-5 text-xl font-bold text-[#2B426A]">
                Order Not Found
              </h2>

              <p className="mt-2 text-gray-500">
                {error || "We could not find this order."}
              </p>

              <Link
                href="/user/orders"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#008FC5]"
              >
                <FiArrowLeft />
                Back to Orders
              </Link>
            </div>
          )}

          {order && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white p-6 shadow-sm">
                <div>
                  <p className="text-sm text-gray-500">Order ID</p>
                  <h1 className="mt-1 text-2xl font-bold text-[#2B426A]">
                    #{order.id}
                  </h1>
                  <p className="mt-2 text-sm text-gray-500">
                    <FiCalendar className="mr-1 inline" />
                    {new Date(order.createdAt).toLocaleDateString(
                      "en-BD",
                      {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  </p>
                </div>

                <span
                  className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(order.status)}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="rounded-xl bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-lg font-bold text-[#2B426A]">
                  Order Summary
                </h2>

                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <span className="text-gray-500">Order ID</span>
                    <span className="font-semibold text-[#2B426A]">
                      #{order.id}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <span className="text-gray-500">Order Status</span>
                    <span className="font-semibold capitalize text-gray-700">
                      {order.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <span className="text-gray-500">Order Date</span>
                    <span className="font-medium text-gray-700">
                      {new Date(order.createdAt).toLocaleDateString("en-BD")}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="font-bold text-[#2B426A]">
                      Total Amount
                    </span>
                    <span className="text-xl font-bold text-[#01A6E4]">
                      ${order.total.toLocaleString("en-BD")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-white p-6 shadow-sm">
                <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#2B426A]">
                  <FiCreditCard />
                  Payment Information
                </h2>

                <p className="text-sm text-gray-500">
                  Payment details are not available in the current order
                  summary.
                </p>
              </div>

              
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
