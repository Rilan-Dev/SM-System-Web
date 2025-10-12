// /components/RoleGate.tsx
"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/store/useStore";
import { isRouteAllowed, Role } from "@/lib/permissions";

export default function RoleGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated } = useStore();

  useEffect(() => {
    if (!isAuthenticated || !user?.role) {
      router.replace("/login");
      return;
    }
    if (!isRouteAllowed(pathname, user.role as Role)) {
      router.replace(`/${user.role}`);
    }
  }, [isAuthenticated, user?.role, pathname, router]);

  if (!isAuthenticated || !user?.role) return null;
  return <>{children}</>;
}
