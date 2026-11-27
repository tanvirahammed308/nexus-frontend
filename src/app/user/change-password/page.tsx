
"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import {
  FiArrowLeft,
  FiEye,
  FiEyeOff,
  FiLock,
  FiShield,
} from "react-icons/fi";

import Alert from "@/components/ui/Alert";
import AuthGuard from "@/components/auth/AuthGuard";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  changePassword,
  clearPasswordError,
} from "@/lib/features/users/userSlice";

type PasswordFields = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type PasswordFieldName = keyof PasswordFields;

type AlertState = {
  type: "success" | "error" | "warning" | "info";
  message: string;
};

const initialFields: PasswordFields = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function ChangePasswordPage() {
  const dispatch = useAppDispatch();

  const { passwordLoading } = useAppSelector(
    (state) => state.users,
  );

  const [fields, setFields] =
    useState<PasswordFields>(initialFields);

  const [showPassword, setShowPassword] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [alert, setAlert] = useState<AlertState | null>(null);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = event.target;

    setFields((previous) => ({
      ...previous,
      [name]: value,
    }));

    dispatch(clearPasswordError());
  };

  const togglePassword = (name: PasswordFieldName) => {
    setShowPassword((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setAlert(null);

    if (
      !fields.currentPassword ||
      !fields.newPassword ||
      !fields.confirmPassword
    ) {
      setAlert({
        type: "warning",
        message: "Please fill in all password fields.",
      });
      return;
    }

    if (fields.newPassword.length < 8) {
      setAlert({
        type: "warning",
        message: "New password must be at least 8 characters long.",
      });
      return;
    }

    if (fields.newPassword === fields.currentPassword) {
      setAlert({
        type: "warning",
        message:
          "Your new password must be different from your current password.",
      });
      return;
    }

    if (fields.newPassword !== fields.confirmPassword) {
      setAlert({
        type: "warning",
        message:
          "New password and confirm password do not match.",
      });
      return;
    }

    try {
      await dispatch(
        changePassword({
          currentPassword: fields.currentPassword,
          newPassword: fields.newPassword,
        }),
      ).unwrap();

      setFields(initialFields);

      setAlert({
        type: "success",
        message: "Your password has been changed successfully.",
      });
    } catch (error: unknown) {
      setAlert({
        type: "error",
        message:
          typeof error === "string"
            ? error
            : "Failed to change password. Please try again.",
      });
    }
  };

  const renderPasswordField = (
    name: PasswordFieldName,
    label: string,
    placeholder: string,
  ) => (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-[#2B426A]"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={name}
          name={name}
          type={showPassword[name] ? "text" : "password"}
          value={fields[name]}
          onChange={handleChange}
          placeholder={placeholder}
          autoComplete={
            name === "currentPassword"
              ? "current-password"
              : "new-password"
          }
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 pr-12 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/10"
        />

        <button
          type="button"
          onClick={() => togglePassword(name)}
          aria-label={
            showPassword[name] ? "Hide password" : "Show password"
          }
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-[#01A6E4]"
        >
          {showPassword[name] ? (
            <FiEyeOff size={19} />
          ) : (
            <FiEye size={19} />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/user/dashboard"
            className="mb-6 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-[#2B426A] transition hover:border-[#01A6E4] hover:text-[#01A6E4]"
          >
            <FiArrowLeft />
            Back to Dashboard
          </Link>

          {alert && (
            <div className="mb-5">
              <Alert
                type={alert.type}
                message={alert.message}
                onClose={() => setAlert(null)}
              />
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-6 py-6 sm:px-8">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#01A6E4]/10 text-[#01A6E4]">
                  <FiLock size={26} />
                </div>

                <div>
                  <h1 className="text-2xl font-bold text-[#2B426A]">
                    Change Password
                  </h1>

                  <p className="mt-1 text-sm text-gray-500">
                    Update your account password securely.
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-6 px-6 py-7 sm:px-8"
            >
              {renderPasswordField(
                "currentPassword",
                "Current Password",
                "Enter your current password",
              )}

              {renderPasswordField(
                "newPassword",
                "New Password",
                "Enter your new password",
              )}

              {renderPasswordField(
                "confirmPassword",
                "Confirm New Password",
                "Re-enter your new password",
              )}

              <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-4">
                <FiShield
                  className="mt-0.5 shrink-0 text-[#01A6E4]"
                  size={20}
                />

                <p className="text-sm leading-6 text-gray-600">
                  Choose a strong password with at least 8 characters.
                  Avoid using a password you use on other websites.
                </p>
              </div>

              <button
                type="submit"
                disabled={passwordLoading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#01A6E4] px-5 py-3 font-semibold text-white transition hover:bg-[#008fc7] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FiLock size={18} />

                {passwordLoading
                  ? "Updating Password..."
                  : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
