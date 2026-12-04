
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";

import {
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiShoppingBag,
  FiArrowRight,
  FiPackage,
} from "react-icons/fi";

import api from "@/lib/Axios";
import { useAppSelector } from "@/lib/hooks";

interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  productImage: string | null;
  quantity: number;
  unitPrice: number;
}

interface Order {
  id: number;
  total: number;
  status: string;
  paymentStatus: string;
  stripeCheckoutSessionId: string | null;
  items: OrderItem[];
  createdAt: string;
}

interface OrderResponse {
  message: string;
  order: Order;
}

type PaymentState = "loading" | "success" | "pending" | "failed";

const formatPrice = (price: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ??
      error.message ??
      "Unable to verify your payment."
    );
  }

  return "Unable to verify your payment.";
};

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { user, isLoading: authLoading } = useAppSelector(
    (state) => state.auth,
  );

  const sessionId = searchParams.get("session_id");

  const [paymentState, setPaymentState] =
    useState<PaymentState>("loading");

  const [order, setOrder] = useState<Order | null>(null);

  const [error, setError] = useState<string | null>(null);

  const [retryCount, setRetryCount] = useState(0);

  const verifyPayment = useCallback(
    async (signal?: AbortSignal) => {
      if (!sessionId) {
        setPaymentState("failed");
        setError("Stripe session ID is missing.");
        return;
      }

      const token = localStorage.getItem("accessToken");

      if (!token) {
        setPaymentState("failed");
        setError("Please log in to verify your order.");
        return;
      }

      try {
        const response = await api.get<OrderResponse>(
          `/orders/my-orders/session/${encodeURIComponent(sessionId)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal,
          },
        );

        if (signal?.aborted) return;

        const currentOrder = response.data.order;

        setOrder(currentOrder);
        setError(null);

        if (currentOrder.paymentStatus === "paid") {
          setPaymentState("success");
        } else if (
          [
            "failed",
            "expired",
            "refunded",
            "paid_stock_issue",
          ].includes(currentOrder.paymentStatus)
        ) {
          setPaymentState("failed");

          setError(
            currentOrder.paymentStatus === "refunded"
              ? "Your payment was refunded."
              : "Your payment could not be completed successfully.",
          );
        } else {
          setPaymentState("pending");
        }
      } catch (verificationError: unknown) {
        if (signal?.aborted) return;

        setPaymentState("pending");
        setError(getErrorMessage(verificationError));
      }
    },
    [sessionId],
  );

  // Authentication check
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  // Verify payment after authentication is restored
  useEffect(() => {
    if (authLoading || !user) return;

    const controller = new AbortController();

    const runVerification = async () => {
      await verifyPayment(controller.signal);
    };

    void runVerification();

    return () => {
      controller.abort();
    };
  }, [authLoading, user, verifyPayment]);

  // Retry payment verification every 4 seconds
  useEffect(() => {
    if (paymentState !== "pending" || !user) return;

    const controller = new AbortController();

    const timeoutId = window.setTimeout(() => {
      void verifyPayment(controller.signal);
    }, 4000);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [paymentState, user, retryCount, verifyPayment]);

  const handleRetry = () => {
    setPaymentState("loading");
    setRetryCount((previous) => previous + 1);
  };

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#01A6E4] border-t-transparent" />
      </div>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">

        {/* Loading */}
        {paymentState === "loading" && (
          <div className="py-10 text-center">
            <div className="mx-auto mb-6 h-16 w-16 animate-spin rounded-full border-4 border-[#01A6E4] border-t-transparent" />

            <h1 className="text-2xl font-bold text-[#2B426A]">
              Verifying Your Payment
            </h1>

            <p className="mt-3 text-gray-500">
              Please wait while we confirm your payment.
            </p>
          </div>
        )}

        {/* Payment Successful */}
        {paymentState === "success" && (
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
              <FiCheckCircle size={44} />
            </div>

            <h1 className="text-3xl font-bold text-[#2B426A]">
              Payment Successful!
            </h1>

            <p className="mt-3 text-gray-500">
              Thank you for your purchase. Your payment has
              been successfully confirmed.
            </p>

            {order && (
              <div className="mt-8 rounded-xl bg-gray-50 p-5 text-left">
                <div className="flex justify-between border-b border-gray-200 pb-4">
                  <span className="text-gray-500">Order ID</span>
                  <span className="font-semibold text-[#2B426A]">
                    #{order.id}
                  </span>
                </div>

                <div className="flex justify-between border-b border-gray-200 py-4">
                  <span className="text-gray-500">Payment Status</span>
                  <span className="font-semibold text-green-600">
                    Paid
                  </span>
                </div>

                <div className="flex justify-between pt-4">
                  <span className="text-gray-500">Total</span>
                  <span className="text-lg font-bold text-[#2B426A]">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
            )}

            {order?.items && order.items.length > 0 && (
              <div className="mt-6 text-left">
                <h2 className="mb-4 font-bold text-[#2B426A]">
                  Ordered Products
                </h2>

                <div className="divide-y divide-gray-100">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                          {item.productImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.productImage}
                              alt={item.productName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <FiPackage className="text-gray-400" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-medium text-[#2B426A]">
                            {item.productName}
                          </p>
                          <p className="text-sm text-gray-500">
                            Quantity: {item.quantity}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 font-semibold text-gray-700">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/user/orders"
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#028cc1]"
              >
                View My Orders
                <FiArrowRight />
              </Link>

              <Link
                href="/products"
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 px-6 py-3 font-semibold text-[#2B426A] transition hover:bg-gray-50"
              >
                <FiShoppingBag />
                Continue Shopping
              </Link>
            </div>
          </div>
        )}

        {/* Payment Pending */}
        {paymentState === "pending" && (
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <FiClock size={44} />
            </div>

            <h1 className="text-3xl font-bold text-[#2B426A]">
              Payment Processing
            </h1>

            <p className="mt-3 text-gray-500">
              Your payment confirmation is still being processed.
              Please wait while we verify your order.
            </p>

            {order && (
              <p className="mt-4 text-sm text-gray-500">
                Order ID: #{order.id}
              </p>
            )}

            {error && (
              <p className="mt-4 text-sm text-amber-700">
                {error}
              </p>
            )}

            <div className="mx-auto mt-6 h-8 w-8 animate-spin rounded-full border-4 border-[#01A6E4] border-t-transparent" />

            <button
              type="button"
              onClick={handleRetry}
              className="mt-6 rounded-lg bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#028cc1]"
            >
              Check Payment Again
            </button>
          </div>
        )}

        {/* Payment Failed */}
        {paymentState === "failed" && (
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-600">
              <FiXCircle size={44} />
            </div>

            <h1 className="text-3xl font-bold text-[#2B426A]">
              Payment Not Confirmed
            </h1>

            <p className="mt-3 text-gray-500">
              We could not confirm your payment.
            </p>

            {error && (
              <p className="mt-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/user/orders"
                className="flex flex-1 items-center justify-center rounded-lg bg-[#01A6E4] px-6 py-3 font-semibold text-white hover:bg-[#028cc1]"
              >
                View My Orders
              </Link>

              <Link
                href="/products"
                className="flex flex-1 items-center justify-center rounded-lg border border-gray-300 px-6 py-3 font-semibold text-[#2B426A] hover:bg-gray-50"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#01A6E4] border-t-transparent" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
