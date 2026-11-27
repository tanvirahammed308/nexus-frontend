
"use client";

import Link from "next/link";

import {
  FiUser,
  FiMail,
  FiShield,
  FiHash,
  FiArrowLeft,
  FiPackage,
  FiMapPin,
  FiHeart,
  FiLock,
  FiEdit2,
} from "react-icons/fi";

import { useAppSelector } from "@/lib/hooks";
import AuthGuard from "@/components/auth/AuthGuard";

export default function ProfilePage() {
  const { user } = useAppSelector((state) => state.auth);

  const getInitials = (name: string) => {
    return name
      .trim()
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("");
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {/* Back to Dashboard */}
          <Link
            href="/user/dashboard"
            className="mb-6 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-[#2B426A] transition hover:border-[#01A6E4] hover:text-[#01A6E4]"
          >
            <FiArrowLeft />
            Back to Dashboard
          </Link>

          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-[#2B426A] sm:text-3xl">
              My Profile
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View your personal information and manage your account.
            </p>
          </div>

          {/* Profile Overview */}
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            {/* Cover */}
            <div className="h-32 bg-gradient-to-r from-[#01A6E4] to-[#2B426A] sm:h-40" />

            {/* Profile Information */}
            <div className="px-5 pb-6 sm:px-8">
              <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
                {/* Avatar and Name */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-[#01A6E4] text-3xl font-bold text-white shadow-md sm:h-28 sm:w-28">
                    {user?.name ? getInitials(user.name) : <FiUser />}
                  </div>

                  <div className="pb-1">
                    <h2 className="text-xl font-bold text-[#2B426A] sm:text-2xl">
                      {user?.name || "User"}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      {user?.email}
                    </p>
                  </div>
                </div>

                {/* Account Status */}
                <div className="flex items-center gap-2 self-start rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 sm:self-auto">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  Active Account
                </div>
              </div>

              {/* Divider */}
              <div className="my-7 border-t border-gray-100" />

              {/* Personal Information */}
              <div>
                <div className="mb-5">
                  <h3 className="text-lg font-bold text-[#2B426A]">
                    Personal Information
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Your registered account information.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Full Name */}
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="mb-3 flex items-center gap-2 text-[#01A6E4]">
                      <FiUser size={18} />

                      <span className="text-sm font-medium">
                        Full Name
                      </span>
                    </div>

                    <p className="break-words font-semibold text-[#2B426A]">
                      {user?.name || "Not available"}
                    </p>
                  </div>

                  {/* Email */}
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="mb-3 flex items-center gap-2 text-[#01A6E4]">
                      <FiMail size={18} />

                      <span className="text-sm font-medium">
                        Email Address
                      </span>
                    </div>

                    <p className="break-all font-semibold text-[#2B426A]">
                      {user?.email || "Not available"}
                    </p>
                  </div>

                  {/* User ID */}
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="mb-3 flex items-center gap-2 text-[#01A6E4]">
                      <FiHash size={18} />

                      <span className="text-sm font-medium">
                        User ID
                      </span>
                    </div>

                    <p className="font-semibold text-[#2B426A]">
                      #{user?.id ?? "N/A"}
                    </p>
                  </div>

                  {/* Role */}
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="mb-3 flex items-center gap-2 text-[#01A6E4]">
                      <FiShield size={18} />

                      <span className="text-sm font-medium">
                        Account Role
                      </span>
                    </div>

                    <p className="font-semibold capitalize text-[#2B426A]">
                      {user?.role?.toLowerCase() || "User"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Account Management */}
          <div className="mt-7">
            <h3 className="mb-4 text-lg font-bold text-[#2B426A]">
              Account Management
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* My Orders */}
              <Link
                href="/user/orders"
                className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#01A6E4]/40 hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#01A6E4] transition group-hover:bg-[#01A6E4] group-hover:text-white">
                  <FiPackage size={21} />
                </div>

                <h4 className="font-semibold text-[#2B426A]">
                  My Orders
                </h4>

                <p className="mt-1 text-xs text-gray-500">
                  View your order history.
                </p>
              </Link>

              {/* Addresses */}
              <Link
                href="/user/addresses"
                className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#01A6E4]/40 hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#01A6E4] transition group-hover:bg-[#01A6E4] group-hover:text-white">
                  <FiMapPin size={21} />
                </div>

                <h4 className="font-semibold text-[#2B426A]">
                  My Addresses
                </h4>

                <p className="mt-1 text-xs text-gray-500">
                  Manage delivery addresses.
                </p>
              </Link>

              {/* Wishlist */}
              <Link
                href="/user/wishlist"
                className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#01A6E4]/40 hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-500 transition group-hover:bg-red-500 group-hover:text-white">
                  <FiHeart size={21} />
                </div>

                <h4 className="font-semibold text-[#2B426A]">
                  My Wishlist
                </h4>

                <p className="mt-1 text-xs text-gray-500">
                  View your favorite products.
                </p>
              </Link>

              {/* Change Password */}
              <Link
                href="/user/change-password"
                className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#01A6E4]/40 hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600 transition group-hover:bg-purple-600 group-hover:text-white">
                  <FiLock size={21} />
                </div>

                <h4 className="font-semibold text-[#2B426A]">
                  Change Password
                </h4>

                <p className="mt-1 text-xs text-gray-500">
                  Update your account password.
                </p>
              </Link>
            </div>
          </div>

          {/* Profile Notice */}
          <div className="mt-7 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <FiShield className="mt-0.5 shrink-0 text-lg text-[#01A6E4]" />

            <div>
              <h4 className="text-sm font-semibold text-[#2B426A]">
                Keep your account secure
              </h4>

              <p className="mt-1 text-xs leading-5 text-gray-600">
                Never share your password with anyone. Use the
                Change Password option to keep your account secure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
