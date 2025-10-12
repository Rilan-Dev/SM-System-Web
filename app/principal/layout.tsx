"use client";

import type React from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useStore";
import { Toaster } from "sonner";
import Cookies from "js-cookie";

export default function PrincipalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, setUser, isAuthenticated, setAuthenticated } = useAuthStore();

  useEffect(() => {
    const token = Cookies.get("access_token");
    const userStr = Cookies.get("user");

    console.log("Token on layout load:", token);
    console.log("User on layout load:", userStr);

    if (token && userStr) {
      try {
        const parsedUser = JSON.parse(userStr);
        if (parsedUser.role === "principal") {
          setUser(parsedUser);
          setAuthenticated(true);
        } else {
          router.push("/login");
        }
      } catch (error) {
        console.error("Error parsing user data:", error);
        Cookies.remove("access_token");
        Cookies.remove("refresh_token");
        Cookies.remove("user");
        router.push("/login");
      }
    } else {
      router.push("/login");
    }
    // Only run on mount
  }, [router, setUser, setAuthenticated]);

  if (!isAuthenticated || user?.role !== "principal") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <main className="flex-1 overflow-y-auto">{children}</main>
      <Toaster position="top-right" />
    </div>
  );
}
