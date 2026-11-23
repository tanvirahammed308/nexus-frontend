
"use client";

import {
  FaCircleCheck,
  FaCircleXmark,
  FaTriangleExclamation,
  FaCircleInfo,
  FaXmark,
} from "react-icons/fa6";

type AlertVariant = "success" | "error" | "warning" | "info";

interface AlertProps {
  type?: AlertVariant;
  message: string;
  onClose?: () => void;
}

const styles: Record<AlertVariant, string> = {
  success: "border-green-200 bg-green-50 text-green-700",
  error: "border-red-200 bg-red-50 text-red-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  info: "border-sky-200 bg-sky-50 text-sky-700",
};

const icons = {
  success: FaCircleCheck,
  error: FaCircleXmark,
  warning: FaTriangleExclamation,
  info: FaCircleInfo,
};

export default function Alert({
  type = "info",
  message,
  onClose,
}: AlertProps) {
  const Icon = icons[type];

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      className={`fixed right-4 top-4 z-[9999] flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg sm:right-6 sm:top-6 ${styles[type]}`}
    >
      <Icon className="mt-0.5 shrink-0 text-base" />

      <p className="min-w-0 flex-1 break-words">{message}</p>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close alert"
          className="shrink-0 rounded p-1 opacity-70 hover:opacity-100"
        >
          <FaXmark />
        </button>
      )}
    </div>
  );
}
