
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiPackage,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiMapPin,
  FiX,
} from "react-icons/fi";

import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/lib/store";

import {
  fetchOrders,
  updateOrder,
  deleteOrder,
} from "@/lib/features/orders/orderSlice";

import type { Order } from "@/types/order";
import Alert from "@/components/ui/Alert";

type AlertVariant = "success" | "error" | "warning" | "info";

interface AlertState {
  type: AlertVariant;
  message: string;
}

const orderStatuses = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const getStatusStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case "pending":
      return "bg-amber-50 text-amber-600";

    case "processing":
      return "bg-blue-50 text-blue-600";

    case "shipped":
      return "bg-purple-50 text-purple-600";

    case "delivered":
      return "bg-green-50 text-green-600";

    case "cancelled":
      return "bg-red-50 text-red-600";

    default:
      return "bg-gray-100 text-gray-600";
  }
};

export default function AdminOrdersPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  // Auth State
  const {
    user: admin,
    isAuthenticated,
    isLoading: authLoading,
  } = useSelector((state: RootState) => state.auth);

  // Orders Redux State
  const { orders, isLoading, error } = useSelector(
    (state: RootState) => state.orders
  );

  // Local State
  const [search, setSearch] = useState("");
  const [alert, setAlert] = useState<AlertState | null>(null);

  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [ordersPerPage, setOrdersPerPage] = useState(5);

  // Custom Alert
  const showAlert = (type: AlertVariant, message: string) => {
    setAlert({ type, message });
  };

  // Auto Close Alert
  useEffect(() => {
    if (!alert) return;

    const timer = setTimeout(() => {
      setAlert(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [alert]);

  // Admin Protection and Fetch Orders
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !admin) {
      router.replace("/login");
      return;
    }

    if (admin.role !== "ADMIN") {
      router.replace("/");
      return;
    }

    void dispatch(fetchOrders());
  }, [authLoading, isAuthenticated, admin, dispatch, router]);

  // Search Orders
  const filteredOrders = orders.filter((order) => {
    const query = search.trim().toLowerCase();

    return (
      String(order.id).includes(query) ||
      order.status.toLowerCase().includes(query) ||
      (order.shippingAddress ?? "").toLowerCase().includes(query)
    );
  });

  // Pagination Calculation
  const totalOrders = filteredOrders.length;
  const totalPages = Math.ceil(totalOrders / ordersPerPage);

  const activePage =
    totalPages === 0 ? 1 : Math.min(currentPage, totalPages);

  const startIndex = (activePage - 1) * ordersPerPage;
  const endIndex = startIndex + ordersPerPage;

  const currentOrders = filteredOrders.slice(startIndex, endIndex);

  const pageWindowStart = Math.max(
    1,
    Math.min(activePage - 2, totalPages - 4)
  );

  const pageWindowEnd = Math.min(totalPages, pageWindowStart + 4);

  const pageNumbers = Array.from(
    { length: Math.max(0, pageWindowEnd - pageWindowStart + 1) },
    (_, index) => pageWindowStart + index
  );

  // Statistics
  const totalRevenue = orders.reduce(
    (total, order) => total + Number(order.total || 0),
    0
  );

  const pendingOrders = orders.filter(
    (order) => order.status.toLowerCase() === "pending"
  ).length;

  // Update Order Status
  const handleStatusChange = async (
    orderId: number,
    status: string
  ) => {
    setUpdatingOrderId(orderId);

    try {
      await dispatch(
        updateOrder({
          id: orderId,
          status,
        })
      ).unwrap();

      showAlert("success", "Order status updated successfully!");
    } catch (error: unknown) {
      console.error("Order update failed:", error);

      showAlert(
        "error",
        typeof error === "string"
          ? error
          : "Failed to update order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Open Delete Modal
  const handleDelete = (order: Order) => {
    setOrderToDelete(order);
  };

  // Confirm Delete
  const confirmDelete = async () => {
    if (!orderToDelete || deleting) return;

    setDeleting(true);

    try {
      await dispatch(deleteOrder(orderToDelete.id)).unwrap();

      setOrderToDelete(null);
      showAlert("success", "Order deleted successfully!");
    } catch (error: unknown) {
      console.error("Order deletion failed:", error);

      setOrderToDelete(null);

      showAlert(
        "error",
        typeof error === "string" ? error : "Failed to delete order."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Refresh Orders
  const handleRefresh = async () => {
    try {
      await dispatch(fetchOrders()).unwrap();

      setCurrentPage(1);
      showAlert("success", "Orders refreshed successfully!");
    } catch (error: unknown) {
      console.error("Order refresh failed:", error);

      showAlert(
        "error",
        typeof error === "string" ? error : "Failed to refresh orders."
      );
    }
  };

  // Loading and Authorization
  if (
    authLoading ||
    !isAuthenticated ||
    !admin ||
    admin.role !== "ADMIN"
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#01A6E4]" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F7FB] p-4 sm:p-8">
      {/* Custom Alert */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#2B426A]">
            Manage Orders
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View, track, update and manage customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleRefresh()}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#2B426A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#203653] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiRefreshCw
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Total Orders */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Orders</p>

              <h2 className="mt-2 text-3xl font-bold text-[#2B426A]">
                {orders.length}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-4 text-[#01A6E4]">
              <FiPackage size={25} />
            </div>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Total Order Value</p>

          <h2 className="mt-2 text-3xl font-bold text-[#2B426A]">
            {totalRevenue.toLocaleString("en-BD")}
          </h2>

          <p className="mt-2 text-xs text-gray-400">
            Combined value of all orders
          </p>
        </div>

        {/* Pending Orders */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Pending Orders</p>

          <h2 className="mt-2 text-3xl font-bold text-amber-500">
            {pendingOrders}
          </h2>

          <p className="mt-2 text-xs text-gray-400">
            Orders waiting for processing
          </p>
        </div>
      </div>

      {/* Orders Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Table Header */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#2B426A]">
              All Orders
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              {filteredOrders.length} orders found
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search orders..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#01A6E4]"
            />
          </div>
        </div>

        {/* Redux Error */}
        {error && (
          <div className="m-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wider text-gray-500">
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Shipping Address</th>
                <th className="px-6 py-4">Order Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-gray-400"
                  >
                    Loading orders...
                  </td>
                </tr>
              ) : currentOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-gray-400"
                  >
                    No orders found.
                  </td>
                </tr>
              ) : (
                currentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-gray-50"
                  >
                    {/* Order ID */}
                    <td className="px-6 py-4">
                      <span className="font-bold text-[#2B426A]">
                        #{order.id}
                      </span>
                    </td>

                    {/* Total */}
                    <td className="px-6 py-4">
                      <span className="font-semibold text-[#2B426A]">
                        ৳{Number(order.total).toLocaleString("en-BD")}
                      </span>
                    </td>

                    {/* Shipping Address */}
                    <td className="max-w-xs px-6 py-4">
                      <div className="flex items-start gap-2 text-sm text-gray-600">
                        <FiMapPin className="mt-0.5 shrink-0 text-[#01A6E4]" />

                        <span className="line-clamp-2">
                          {order.shippingAddress || "Not provided"}
                        </span>
                      </div>
                    </td>

                    {/* Order Date */}
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString(
                        "en-GB"
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-start gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>

                        <select
                          value={order.status}
                          disabled={updatingOrderId === order.id}
                          onChange={(event) =>
                            void handleStatusChange(
                              order.id,
                              event.target.value
                            )
                          }
                          aria-label={`Update status for order ${order.id}`}
                          className="max-w-[150px] rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-[#01A6E4] disabled:opacity-50"
                        >
                          {!orderStatuses.includes(
                            order.status.toLowerCase()
                          ) && (
                            <option value={order.status}>
                              {order.status}
                            </option>
                          )}

                          {orderStatuses.map((status) => (
                            <option key={status} value={status}>
                              {status.charAt(0).toUpperCase() +
                                status.slice(1)}
                            </option>
                          ))}
                        </select>

                        {updatingOrderId === order.id && (
                          <span className="text-xs text-[#01A6E4]">
                            Updating...
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleDelete(order)}
                          aria-label={`Delete order ${order.id}`}
                          className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                        >
                          <FiTrash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!isLoading && filteredOrders.length > 0 && (
          <div className="flex flex-col gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
              <span>
                Showing{" "}
                <strong className="text-[#2B426A]">
                  {startIndex + 1}
                </strong>{" "}
                to{" "}
                <strong className="text-[#2B426A]">
                  {Math.min(endIndex, totalOrders)}
                </strong>{" "}
                of{" "}
                <strong className="text-[#2B426A]">
                  {totalOrders}
                </strong>{" "}
                orders
              </span>

              <select
                value={ordersPerPage}
                onChange={(event) => {
                  setOrdersPerPage(Number(event.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Orders per page"
                className="rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm outline-none focus:border-[#01A6E4]"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((previous) => Math.max(1, previous - 1))
                }
                disabled={activePage === 1}
                aria-label="Previous page"
                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiChevronLeft size={18} />
              </button>

              {pageWindowStart > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(1)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    1
                  </button>

                  {pageWindowStart > 2 && (
                    <span className="px-1 text-gray-400">...</span>
                  )}
                </>
              )}

              {pageNumbers.map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  aria-current={
                    activePage === page ? "page" : undefined
                  }
                  className={`rounded-lg border px-3 py-2 text-sm transition ${
                    activePage === page
                      ? "border-[#01A6E4] bg-[#01A6E4] font-semibold text-white"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {page}
                </button>
              ))}

              {pageWindowEnd < totalPages && (
                <>
                  {pageWindowEnd < totalPages - 1 && (
                    <span className="px-1 text-gray-400">...</span>
                  )}

                  <button
                    type="button"
                    onClick={() => setCurrentPage(totalPages)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    {totalPages}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((previous) =>
                    Math.min(totalPages, previous + 1)
                  )
                }
                disabled={activePage === totalPages}
                aria-label="Next page"
                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Delete Confirmation Modal */}
      {orderToDelete && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <button
              type="button"
              onClick={() => setOrderToDelete(null)}
              disabled={deleting}
              aria-label="Close modal"
              className="ml-auto flex rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
            >
              <FiX size={20} />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <FiTrash2 size={26} />
            </div>

            <h2 className="mt-4 text-center text-xl font-bold text-[#2B426A]">
              Delete Order?
            </h2>

            <p className="mt-2 text-center text-sm text-gray-500">
              Are you sure you want to delete order{" "}
              <strong className="text-gray-700">
                #{orderToDelete.id}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setOrderToDelete(null)}
                disabled={deleting}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={deleting}
                className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
