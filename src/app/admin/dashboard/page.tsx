
"use client";

import { useCallback, useEffect, useState, type ElementType } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  FiGrid,
  FiBox,
  FiShoppingCart,
  FiUsers,
  FiTag,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiPackage,
  FiAlertTriangle,
  FiDollarSign,
  FiTrendingUp,
  FiRefreshCw,
  FiArrowRight,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { logout } from "@/lib/features/auth/authSlice";
import api from "@/lib/Axios";

import AdminGuard from "@/components/auth/AdminGuard";

// -------------------- Types --------------------

interface Product {
  id: string | number;
  name: string;
  price: number;
  stock: number;
  createdAt?: string;
}

interface DashboardCardProps {
  title: string;
  value: string;
  description: string;
  icon: ElementType;
  iconBg: string;
  iconColor: string;
}

// -------------------- Helpers --------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseProduct(value: unknown): Product | null {
  if (!isRecord(value)) return null;

  const { id, name, price, stock, createdAt } = value;

  if (
    (typeof id !== "string" && typeof id !== "number") ||
    typeof name !== "string"
  ) {
    return null;
  }

  const parsedPrice = Number(price);
  const parsedStock = Number(stock);

  return {
    id,
    name,
    price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
    stock: Number.isFinite(parsedStock) ? parsedStock : 0,
    createdAt: typeof createdAt === "string" ? createdAt : undefined,
  };
}

function extractProducts(data: unknown): Product[] {
  let productData: unknown = data;

  if (isRecord(productData)) {
    if ("products" in productData) {
      productData = productData.products;
    } else if ("data" in productData) {
      productData = productData.data;

      if (isRecord(productData) && "products" in productData) {
        productData = productData.products;
      }
    }
  }

  if (!Array.isArray(productData)) return [];

  return productData
    .map(parseProduct)
    .filter((product): product is Product => product !== null);
}

function getErrorMessage(error: unknown): string {
  if (
    isRecord(error) &&
    isRecord(error.response) &&
    isRecord(error.response.data)
  ) {
    const message = error.response.data.message;

    if (typeof message === "string") {
      return message;
    }

    if (Array.isArray(message)) {
      return message
        .filter((item): item is string => typeof item === "string")
        .join(", ");
    }
  }

  return "Unable to load dashboard data. Please try again.";
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date?: string): string {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// -------------------- Dashboard Card --------------------

function DashboardCard({
  title,
  value,
  description,
  icon: Icon,
  iconBg,
  iconColor,
}: DashboardCardProps) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h2 className="mt-3 text-2xl font-bold text-[#2B426A]">
            {value}
          </h2>

          <p className="mt-2 text-xs text-gray-400">
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${iconBg}`}>
          <Icon className={`text-xl ${iconColor}`} />
        </div>
      </div>
    </div>
  );
}

// -------------------- Navigation --------------------

const navigation = [
  {
    name: "Dashboard",
    href: "/admin/dashboard",
    icon: FiGrid,
  },
  {
    name: "Products",
    href: "/admin/products",
    icon: FiBox,
  },
  {
    name: "Categories",
    href: "/admin/categories",
    icon: FiTag,
  },
  {
    name: "Orders",
    href: "/admin/orders",
    icon: FiShoppingCart,
  },
  {
    name: "Users",
    href: "/admin/users",
    icon: FiUsers,
  },
];

// -------------------- Dashboard Content --------------------

function DashboardContent() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { user } = useAppSelector((state) => state.auth);

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // -------------------- Fetch Products --------------------

  const requestProducts = useCallback(async (): Promise<Product[]> => {
    const response = await api.get<unknown>("/products");

    return extractProducts(response.data);
  }, []);

  // Initial API request
  useEffect(() => {
    let isActive = true;

    const loadProducts = async () => {
      try {
        const result = await requestProducts();

        if (isActive) {
          setProducts(result);
          setError(null);
        }
      } catch (err: unknown) {
        if (isActive) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (isActive) {
          setLoadingProducts(false);
        }
      }
    };

    void loadProducts();

    return () => {
      isActive = false;
    };
  }, [requestProducts]);

  // -------------------- Refresh Products --------------------

  const handleRefresh = async () => {
    try {
      setLoadingProducts(true);
      setError(null);

      const result = await requestProducts();

      setProducts(result);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingProducts(false);
    }
  };

  // -------------------- Logout --------------------

  const handleLogout = () => {
    localStorage.removeItem("accessToken");

    dispatch(logout());

    router.replace("/login");
  };

  // -------------------- Statistics --------------------

  const totalProducts = products.length;

  const lowStockProducts = products.filter(
    (product) => product.stock > 0 && product.stock <= 5
  ).length;

  const outOfStockProducts = products.filter(
    (product) => product.stock <= 0
  ).length;

  const inventoryValue = products.reduce(
    (total, product) => total + product.price * product.stock,
    0
  );

  const recentProducts = [...products]
    .sort((a, b) => {
      const dateA = a.createdAt
        ? new Date(a.createdAt).getTime()
        : 0;

      const dateB = b.createdAt
        ? new Date(b.createdAt).getTime()
        : 0;

      return dateB - dateA;
    })
    .slice(0, 5);

  // -------------------- UI --------------------

  return (
    <div className="min-h-screen bg-[#F5F7FB]">

      {/* Mobile Overlay */}

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#2B426A] text-white transition-transform duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        } lg:translate-x-0`}
      >

        {/* Logo */}

        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link
            href="/admin/dashboard"
            className="text-2xl font-bold"
          >
            Nexa<span className="text-[#01A6E4]">Cart</span>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-white lg:hidden"
            aria-label="Close menu"
          >
            <FiX size={23} />
          </button>
        </div>

        {/* Admin Info */}

        <div className="mx-4 mt-6 rounded-xl bg-white/10 p-4">
          <p className="text-xs text-blue-200">
            Logged in as
          </p>

          <p className="mt-1 truncate font-semibold">
            {user?.name || "Administrator"}
          </p>

          <p className="mt-1 text-xs text-blue-200">
            Administrator
          </p>
        </div>

        {/* Navigation */}

        <nav className="mt-8 flex-1 space-y-2 px-4">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-blue-200">
            Main Menu
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/admin/dashboard";

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[#01A6E4] text-white shadow-lg"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Navigation */}

        <div className="space-y-2 border-t border-white/10 p-4">
          <Link
            href="/admin/settings"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-blue-100 transition hover:bg-white/10"
          >
            <FiSettings size={19} />
            Settings
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-200 transition hover:bg-red-500/20"
          >
            <FiLogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}

      <div className="min-h-screen lg:pl-64">

        {/* Header */}

        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#2B426A] hover:bg-gray-100 lg:hidden"
              aria-label="Open menu"
            >
              <FiMenu size={23} />
            </button>

            <div>
              <h1 className="text-lg font-bold text-[#2B426A] sm:text-xl">
                Admin Dashboard
              </h1>

              <p className="hidden text-xs text-gray-400 sm:block">
                Manage your NexaCart store
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#2B426A]">
                {user?.name || "Admin"}
              </p>

              <p className="text-xs text-gray-400">
                {user?.email}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#01A6E4] font-bold text-white">
              {(user?.name || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Dashboard Body */}

        <main className="p-4 sm:p-8">

          {/* Welcome */}

          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-[#2B426A]">
                Welcome back, {user?.name || "Admin"}!
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Here&apos;s what&apos;s happening with your store today.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loadingProducts}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#2B426A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#203653] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FiRefreshCw
                className={loadingProducts ? "animate-spin" : ""}
              />

              {loadingProducts ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {/* Error */}

          {error && (
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loadingProducts}
                className="font-semibold underline disabled:opacity-50"
              >
                Try again
              </button>
            </div>
          )}

          {/* Statistics */}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <DashboardCard
              title="Total Products"
              value={loadingProducts ? "..." : String(totalProducts)}
              description="Products in your store"
              icon={FiPackage}
              iconBg="bg-blue-50"
              iconColor="text-blue-600"
            />

            <DashboardCard
              title="Low Stock"
              value={loadingProducts ? "..." : String(lowStockProducts)}
              description="Products with 1–5 items"
              icon={FiAlertTriangle}
              iconBg="bg-amber-50"
              iconColor="text-amber-600"
            />

            <DashboardCard
              title="Out of Stock"
              value={loadingProducts ? "..." : String(outOfStockProducts)}
              description="Products currently unavailable"
              icon={FiTrendingUp}
              iconBg="bg-red-50"
              iconColor="text-red-600"
            />

            <DashboardCard
              title="Inventory Value"
              value={
                loadingProducts
                  ? "..."
                  : formatCurrency(inventoryValue)
              }
              description="Estimated stock value"
              icon={FiDollarSign}
              iconBg="bg-green-50"
              iconColor="text-green-600"
            />

          </div>

          {/* Recent Products */}

          <section className="mt-8 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

            <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#2B426A]">
                  Recent Products
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  Latest products added to your store
                </p>
              </div>

              <Link
                href="/admin/products"
                className="flex items-center gap-2 text-sm font-semibold text-[#01A6E4] hover:text-[#2B426A]"
              >
                View All Products
                <FiArrowRight />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">

                <thead className="bg-gray-50">
                  <tr className="text-xs uppercase tracking-wider text-gray-500">
                    <th className="px-6 py-4 font-semibold">
                      Product
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Price
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Stock
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Status
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Created
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">

                  {loadingProducts ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-12 text-center text-sm text-gray-400"
                      >
                        Loading products...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-12 text-center text-sm text-red-500"
                      >
                        Could not load products.
                      </td>
                    </tr>
                  ) : recentProducts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-12 text-center text-sm text-gray-400"
                      >
                        No products found.
                      </td>
                    </tr>
                  ) : (
                    recentProducts.map((product) => {
                      const isOutOfStock = product.stock <= 0;

                      const isLowStock =
                        product.stock > 0 && product.stock <= 5;

                      return (
                        <tr
                          key={product.id}
                          className="transition hover:bg-gray-50"
                        >
                          <td className="px-6 py-4">
                            <p className="font-semibold text-[#2B426A]">
                              {product.name}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              ID: {product.id}
                            </p>
                          </td>

                          <td className="px-6 py-4 text-sm font-medium text-gray-600">
                            {formatCurrency(product.price)}
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-600">
                            {product.stock}
                          </td>

                          <td className="px-6 py-4">
                            {isOutOfStock ? (
                              <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                                Out of Stock
                              </span>
                            ) : isLowStock ? (
                              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600">
                                Low Stock
                              </span>
                            ) : (
                              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                                In Stock
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-500">
                            {formatDate(product.createdAt)}
                          </td>
                        </tr>
                      );
                    })
                  )}

                </tbody>
              </table>
            </div>
          </section>

          {/* Quick Actions */}

          <section className="mt-8">
            <h3 className="mb-4 text-lg font-bold text-[#2B426A]">
              Quick Actions
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <Link
                href="/admin/products"
                className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-[#01A6E4] hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-blue-50 p-3 text-[#01A6E4]">
                    <FiBox size={23} />
                  </div>

                  <div>
                    <h4 className="font-semibold text-[#2B426A]">
                      Manage Products
                    </h4>

                    <p className="mt-1 text-xs text-gray-400">
                      Add, edit and delete products
                    </p>
                  </div>
                </div>

                <FiArrowRight className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#01A6E4]" />
              </Link>

              <Link
                href="/admin/orders"
                className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-[#01A6E4] hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                    <FiShoppingCart size={23} />
                  </div>

                  <div>
                    <h4 className="font-semibold text-[#2B426A]">
                      Manage Orders
                    </h4>

                    <p className="mt-1 text-xs text-gray-400">
                      View and manage customer orders
                    </p>
                  </div>
                </div>

                <FiArrowRight className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#01A6E4]" />
              </Link>

            </div>
          </section>

        </main>
      </div>
    </div>
  );
}

// -------------------- Main Component --------------------

export default function AdminDashboardPage() {
  return (
    <AdminGuard>
      <DashboardContent />
    </AdminGuard>
  );
}
