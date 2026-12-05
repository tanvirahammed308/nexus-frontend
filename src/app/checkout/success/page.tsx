
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  useSearchParams,
  useRouter,
} from "next/navigation";

import Link from "next/link";
import Image from "next/image";

import {
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiShoppingBag,
  FiPackage,
  FiRefreshCw,
} from "react-icons/fi";

import api from "@/lib/Axios";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { clearCart } from "@/lib/features/cart/cartSlice";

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
  stripeCheckoutSessionId: string;
  items: OrderItem[];
  createdAt: string;
}

interface OrderResponse {
  message: string;
  order: Order;
}

type PaymentState = "loading" | "pending" | "paid" | "failed";

function CheckoutSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  const sessionId = searchParams.get("session_id");

  const { user, isLoading: authLoading } = useAppSelector(
    (state) => state.auth,
  );

  const [order, setOrder] = useState<Order | null>(null);

  const [paymentState, setPaymentState] =
    useState<PaymentState>("loading");

  const [retryCount, setRetryCount] = useState(0);

  const [errorMessage, setErrorMessage] = useState("");

  const formatPrice = (price: number) =>
    price.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });

  // Verify payment with the backend.
  const verifyPayment = useCallback(
    async (signal: AbortSignal) => {
      if (!sessionId || signal.aborted) return;

      const token = localStorage.getItem("accessToken");

      if (!token) {
        router.replace("/login");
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

        if (signal.aborted) return;

        const verifiedOrder = response.data.order;

        setOrder(verifiedOrder);

        if (verifiedOrder.paymentStatus === "paid") {
          // Read the source belonging to this exact Stripe session.
          const storageKey =
            `nexcart_checkout_source_${sessionId}`;

          const checkoutSource =
            localStorage.getItem(storageKey);

          // Clear only the cart used for cart checkout.
          if (checkoutSource === "cart") {
            dispatch(clearCart());
          }

          localStorage.removeItem(storageKey);

          setErrorMessage("");
          setPaymentState("paid");

          return;
        }

        if (
          [
            "failed",
            "expired",
            "refunded",
            "payment_failed",
          ].includes(verifiedOrder.paymentStatus)
        ) {
          setErrorMessage("Your payment was not completed.");
          setPaymentState("failed");

          return;
        }

        setErrorMessage(
          "Your payment confirmation is still being processed.",
        );

        setPaymentState("pending");
      } catch (error: unknown) {
        if (signal.aborted) return;

        const axiosError = error as {
          response?: {
            status?: number;
          };
        };

        if (axiosError.response?.status === 401) {
          router.replace("/login");
          return;
        }

        setErrorMessage(
          "We are waiting for your payment confirmation. Please try again shortly.",
        );

        setPaymentState("pending");
      }
    },
    [sessionId, router, dispatch],
  );

  // Authentication and initial payment verification.
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!sessionId) return;

    const controller = new AbortController();

    // Defer verification until after the effect has completed.
    const timeoutId = window.setTimeout(() => {
      void verifyPayment(controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [
    authLoading,
    user,
    sessionId,
    router,
    verifyPayment,
    retryCount,
  ]);

  // Automatically retry pending payments.
  useEffect(() => {
    if (paymentState !== "pending") return;

    const controller = new AbortController();

    const timeoutId = window.setTimeout(() => {
      void verifyPayment(controller.signal);
    }, 4000);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [paymentState, verifyPayment]);

  // Manual retry.
  const handleRetry = () => {
    setRetryCount((previous) => previous + 1);
  };

  // Invalid session.
  if (!sessionId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F8FC] px-4">
        <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
          <FiXCircle className="mx-auto text-5xl text-red-500" />

          <h1 className="mt-5 text-2xl font-bold text-[#2B426A]">
            Invalid Payment Session
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            We could not find your Stripe checkout session.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#028CC2]"
          >
            <FiShoppingBag />
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F8FC] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-3xl">

        {/* Payment Status */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm sm:p-10">

          {paymentState === "loading" && (
            <>
              <FiRefreshCw className="mx-auto animate-spin text-5xl text-[#01A6E4]" />

              <h1 className="mt-5 text-2xl font-bold text-[#2B426A]">
                Verifying Your Payment
              </h1>

              <p className="mt-3 text-sm text-gray-500">
                Please wait while we verify your payment.
              </p>
            </>
          )}

          {paymentState === "pending" && (
            <>
              <FiClock className="mx-auto text-5xl text-amber-500" />

              <h1 className="mt-5 text-2xl font-bold text-[#2B426A]">
                Payment Processing
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                {errorMessage}
              </p>

              <button
                type="button"
                onClick={handleRetry}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#028CC2]"
              >
                <FiRefreshCw />
                Check Payment Again
              </button>
            </>
          )}

          {paymentState === "paid" && (
            <>
              <FiCheckCircle className="mx-auto text-6xl text-green-500" />

              <h1 className="mt-5 text-2xl font-bold text-[#2B426A] sm:text-3xl">
                Payment Successful!
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Thank you for your purchase. Your payment has been
                successfully verified and your order is confirmed.
              </p>

              <div className="mt-6 rounded-xl bg-green-50 p-4">
                <p className="text-sm font-medium text-green-700">
                  Your order has been placed successfully.
                </p>
              </div>
            </>
          )}

          {paymentState === "failed" && (
            <>
              <FiXCircle className="mx-auto text-6xl text-red-500" />

              <h1 className="mt-5 text-2xl font-bold text-[#2B426A]">
                Payment Failed
              </h1>

              <p className="mt-3 text-sm text-gray-500">
                {errorMessage}
              </p>

              <Link
                href="/checkout"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#028CC2]"
              >
                Try Again
              </Link>
            </>
          )}
        </section>

        {/* Order Details */}
        {order && (
          <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">

            <h2 className="text-xl font-bold text-[#2B426A]">
              Order Details
            </h2>

            <div className="mt-5 grid gap-4 border-b border-gray-100 pb-5 sm:grid-cols-2">

              <div>
                <p className="text-xs text-gray-400">Order ID</p>
                <p className="mt-1 font-semibold text-[#2B426A]">
                  #{order.id}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Payment Status
                </p>
                <p className="mt-1 font-semibold capitalize text-[#2B426A]">
                  {order.paymentStatus.replaceAll("_", " ")}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Order Status</p>
                <p className="mt-1 font-semibold capitalize text-[#2B426A]">
                  {order.status.replaceAll("_", " ")}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Total Amount</p>
                <p className="mt-1 font-bold text-[#01A6E4]">
                  {formatPrice(order.total)}
                </p>
              </div>
            </div>

            <h3 className="mt-6 font-bold text-[#2B426A]">
              Ordered Products
            </h3>

            <div className="mt-4 space-y-4">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-xl border border-gray-100 p-3"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50">
                    {item.productImage ? (
                      <Image
                        src={item.productImage}
                        alt={item.productName}
                        width={64}
                        height={64}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <FiPackage className="text-2xl text-gray-400" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#2B426A]">
                      {item.productName}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-bold text-[#01A6E4]">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            {paymentState === "paid" && (
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/user/orders"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#01A6E4] px-5 py-3 font-semibold text-white transition hover:bg-[#028CC2]"
                >
                  <FiPackage />
                  View My Orders
                </Link>

                <Link
                  href="/products"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 font-semibold text-[#2B426A] transition hover:bg-gray-50"
                >
                  <FiShoppingBag />
                  Continue Shopping
                </Link>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F8FC]">
          <FiRefreshCw className="animate-spin text-4xl text-[#01A6E4]" />
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
