
"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { useAppSelector } from "@/lib/hooks";

interface AdminGuardProps {
  children: ReactNode;
}

export default function AdminGuard({
  children,
}: AdminGuardProps) {
  const router = useRouter();

  const { user, isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth
  );

  // Role must be uppercase
  const isAdmin = user?.role === "ADMIN";


// console.log("ADMIN GUARD DEBUG:", {
//   userRole: user?.role,
//   isAuthenticated,
//   isLoading,
//   isAdmin,
// });

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (!isAdmin) {
      router.replace("/");
    }
  }, [isLoading, isAuthenticated, isAdmin, router]);

  if (isLoading || !isAuthenticated || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#01A6E4]" />
      </div>
    );
  }

  return <>{children}</>;
}
