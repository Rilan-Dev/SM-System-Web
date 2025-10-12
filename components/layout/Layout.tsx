"use client";

import type React from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Toaster } from "react-hot-toast";
import { useStore } from "@/store/useStore";
import Sidebar from "./Sidebar";
import Cookies from "js-cookie";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const router = useRouter();
  const { isAuthenticated, setAuthenticated, setUser } = useStore();

  useEffect(() => {
    const token = Cookies.get("access_token");
    const userStr = Cookies.get("user");

    console.log("Token on layout load:", token);
    console.log("User on layout load:", userStr);

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        setUser(user);
        setAuthenticated(true);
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
  }, [router, setAuthenticated, setUser]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-6">{children}</div>
      </main>
      <Toaster position="top-right" />
    </div>
  );
}
