
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import axios from "axios";

import {
  FiArrowLeft,
  FiCreditCard,
  FiMapPin,
  FiPackage,
  FiShield,
} from "react-icons/fi";

import api from "@/lib/Axios";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import { fetchProducts } from "@/lib/features/products/productSlice";
import { fetchAddresses } from "@/lib/features/addresses/addressSlice";

import type { CartItem } from "@/types/cart";
import type { Address } from "@/types/address";

interface CheckoutResponse {
  checkoutUrl: string;
  sessionId: string;
  orderId: number;
}

interface CheckoutItem {
  productId: number;
  name: string;
  image: string | null;
  price: number;
  quantity: number;
  stock: number;
}

const formatPrice = (price: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);

const getShippingAddress = (address: Address): string => {
  return [
    address.fullName,
    address.phone,
    address.addressLine1,
    address.addressLine2,
    address.city,
    address.state,
    address.postalCode,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");
};

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;

    if (Array.isArray(message)) {
      return message.join(", ");
    }

    return message ?? error.message ?? "Checkout failed.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};

function CheckoutContent() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();

  const { user, isLoading: authLoading } = useAppSelector(
    (state) => state.auth,
  );

  const {
    products,
    isLoading: productsLoading,
  } = useAppSelector((state) => state.products);

  const {
    addresses,
    loading: addressesLoading,
    error: addressesError,
  } = useAppSelector((state) => state.addresses);

  const cartItems = useAppSelector((state) => state.cart.items);

  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Buy Now query parameters
  const isBuyNow = searchParams.get("buyNow") === "true";

  const buyNowProductId = Number(searchParams.get("productId"));

  const buyNowQuantity = Number(
    searchParams.get("quantity") ?? "1",
  );

  // Redirect unauthenticated users.
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=%2Fcheckout");
    }
  }, [authLoading, user, router]);

  // Load products and addresses.
  useEffect(() => {
    if (!user) return;

    if (products.length === 0) {
      void dispatch(fetchProducts());
    }

    if (addresses.length === 0) {
      void dispatch(fetchAddresses());
    }
  }, [dispatch, user, products.length, addresses.length]);

  // Find selected shipping address.
  const selectedAddress = useMemo(() => {
    if (selectedAddressId) {
      const selected = addresses.find(
        (address) => String(address.id) === selectedAddressId,
      );

      if (selected) return selected;
    }

    return (
      addresses.find((address) => address.isDefault) ??
      addresses[0] ??
      null
    );
  }, [addresses, selectedAddressId]);

  // Prepare checkout items.
  const checkoutItems = useMemo<CheckoutItem[]>(() => {
    if (isBuyNow) {
      if (
        !Number.isInteger(buyNowProductId) ||
        buyNowProductId <= 0 ||
        !Number.isInteger(buyNowQuantity) ||
        buyNowQuantity <= 0
      ) {
        return [];
      }

      const product = products.find(
        (item) => item.id === buyNowProductId,
      );

      if (!product) return [];

      return [
        {
          productId: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity: buyNowQuantity,
          stock: product.stock,
        },
      ];
    }

    return cartItems.map((item: CartItem) => ({
      productId: Number(item.productId),
      name: item.name,
      image: item.image,
      price: item.price,
      quantity: item.quantity,
      stock: item.stock,
    }));
  }, [
    isBuyNow,
    buyNowProductId,
    buyNowQuantity,
    products,
    cartItems,
  ]);

  const subtotal = checkoutItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const totalItems = checkoutItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const isLoading =
    authLoading || productsLoading || addressesLoading;

  // Create Stripe Checkout session.
  const handleCheckout = async () => {
    if (checkoutLoading) return;

    setError(null);

    if (!user) {
      router.replace("/login?redirect=%2Fcheckout");
      return;
    }

    if (checkoutItems.length === 0) {
      setError("Your checkout has no valid products.");
      return;
    }

    if (!selectedAddress) {
      setError("Please select a shipping address.");
      return;
    }

    const invalidItem = checkoutItems.find(
      (item) =>
        !Number.isInteger(item.productId) ||
        item.productId <= 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        item.quantity > item.stock ||
        item.stock <= 0,
    );

    if (invalidItem) {
      setError(
        `Invalid quantity or insufficient stock for ${invalidItem.name}.`,
      );
      return;
    }

    const token = localStorage.getItem("accessToken");

    if (!token) {
      router.replace("/login?redirect=%2Fcheckout");
      return;
    }

    try {
      setCheckoutLoading(true);

      const payload = {
        items: checkoutItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        shippingAddress: getShippingAddress(selectedAddress),
      };

      const response = await api.post<CheckoutResponse>(
        "/payments/checkout",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const { checkoutUrl, sessionId } = response.data;

      if (!checkoutUrl || !sessionId) {
        throw new Error(
          "Stripe checkout URL or session ID was not returned.",
        );
      }

      // Save the checkout source for this exact Stripe session.
      const checkoutSource = isBuyNow ? "buyNow" : "cart";

      localStorage.setItem(
        `nexcart_checkout_source_${sessionId}`,
        checkoutSource,
      );

      // Redirect to Stripe.
      window.location.assign(checkoutUrl);
    } catch (checkoutError: unknown) {
      setError(getErrorMessage(checkoutError));
      setCheckoutLoading(false);
    }
  };

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#01A6E4] border-t-transparent" />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#01A6E4] border-t-transparent" />
      </div>
    );
  }

  if (isBuyNow && checkoutItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <FiPackage className="mx-auto mb-4 text-5xl text-gray-400" />

        <h2 className="text-2xl font-bold text-[#2B426A]">
          Product not found
        </h2>

        <p className="mt-2 text-gray-500">
          This product may no longer be available.
        </p>

        <Link
          href="/products"
          className="mt-6 inline-flex rounded-lg bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#028cc1]"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (!isBuyNow && checkoutItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <FiPackage className="mx-auto mb-4 text-5xl text-gray-400" />

        <h2 className="text-2xl font-bold text-[#2B426A]">
          Your cart is empty
        </h2>

        <p className="mt-2 text-gray-500">
          Add some products to your cart before checkout.
        </p>

        <Link
          href="/products"
          className="mt-6 inline-flex rounded-lg bg-[#01A6E4] px-6 py-3 font-semibold text-white transition hover:bg-[#028cc1]"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href={isBuyNow ? "/products" : "/cart"}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#01A6E4]"
          >
            <FiArrowLeft />
            {isBuyNow ? "Back to Products" : "Back to Cart"}
          </Link>

          <h1 className="text-3xl font-bold text-[#2B426A]">
            Checkout
          </h1>

          <p className="mt-2 text-gray-500">
            Review your order and select your shipping address.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left section */}
          <div className="space-y-8 lg:col-span-2">
            {/* Shipping address */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-sky-50 p-3 text-[#01A6E4]">
                    <FiMapPin size={20} />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#2B426A]">
                      Shipping Address
                    </h2>

                    <p className="text-sm text-gray-500">
                      Choose where your order will be delivered.
                    </p>
                  </div>
                </div>

                <Link
                  href="/user/addresses"
                  className="text-sm font-semibold text-[#01A6E4] hover:underline"
                >
                  Manage Addresses
                </Link>
              </div>

              {addressesError && (
                <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {addressesError}
                </p>
              )}

              {addresses.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center">
                  <p className="text-gray-600">
                    You haven&apos;t added a shipping address yet.
                  </p>

                  <Link
                    href="/user/addresses"
                    className="mt-4 inline-flex rounded-lg bg-[#01A6E4] px-5 py-2.5 font-semibold text-white hover:bg-[#028cc1]"
                  >
                    Add Shipping Address
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map((address) => (
                    <label
                      key={address.id}
                      className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition ${
                        String(address.id) ===
                        String(selectedAddress?.id)
                          ? "border-[#01A6E4] bg-sky-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="shippingAddress"
                        value={address.id}
                        checked={
                          String(address.id) ===
                          String(selectedAddress?.id)
                        }
                        onChange={(event) =>
                          setSelectedAddressId(event.target.value)
                        }
                        className="mt-1 h-4 w-4 accent-[#01A6E4]"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#2B426A]">
                            {address.fullName}
                          </span>

                          {address.isDefault && (
                            <span className="rounded-full bg-sky-100 px-2 py-1 text-xs font-medium text-[#01A6E4]">
                              Default
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm text-gray-600">
                          {address.phone}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {[
                            address.addressLine1,
                            address.addressLine2,
                            address.city,
                            address.state,
                            address.postalCode,
                            address.country,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </section>

            {/* Order items */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-sky-50 p-3 text-[#01A6E4]">
                  <FiPackage size={20} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#2B426A]">
                    Order Items
                  </h2>

                  <p className="text-sm text-gray-500">
                    {totalItems} item(s) in your order
                  </p>
                </div>
              </div>

              <div className="divide-y divide-gray-100">
                {checkoutItems.map((item) => (
                  <div
                    key={item.productId}
                    className="flex gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          width={80}
                          height={80}
                          className="h-full w-full object-cover"
                          unoptimized
                        />
                      ) : (
                        <FiPackage className="text-2xl text-gray-400" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-[#2B426A]">
                        {item.name}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        Quantity: {item.quantity}
                      </p>

                      <p className="mt-2 font-semibold text-[#01A6E4]">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>

                    <div className="self-center text-sm text-gray-500">
                      {formatPrice(item.price)} each
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Order summary */}
          <aside className="h-fit rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-[#2B426A]">
              Order Summary
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({totalItems} items)</span>

                <span className="font-medium text-gray-900">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>

                <span className="font-medium text-green-600">
                  Free
                </span>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between text-base font-bold text-[#2B426A]">
                  <span>Total</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleCheckout}
              disabled={
                checkoutLoading ||
                !selectedAddress ||
                addresses.length === 0
              }
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#01A6E4] px-5 py-3.5 font-semibold text-white transition hover:bg-[#028cc1] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {checkoutLoading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Redirecting...
                </>
              ) : (
                <>
                  <FiCreditCard size={19} />
                  Pay with Stripe
                </>
              )}
            </button>

            <div className="mt-5 flex items-start gap-2 rounded-lg bg-gray-50 p-3">
              <FiShield className="mt-0.5 shrink-0 text-green-600" />

              <p className="text-xs leading-5 text-gray-500">
                Secure payment powered by Stripe. Your payment
                information is handled securely by Stripe.
              </p>
            </div>

            <p className="mt-4 text-center text-xs text-gray-400">
              By placing your order, you agree to our terms and
              conditions.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#01A6E4] border-t-transparent" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
