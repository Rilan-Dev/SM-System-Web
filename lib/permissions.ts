// /lib/permissions.ts
export type Role = "admin" | "principal";

type PermissionMap = {
  [K in Role]: {
    // route prefixes this role is NOT allowed to visit
    disallow: string[];
    // menu keys this role should NOT see (optional; helps Sidebar)
    hideMenus: string[];
  };
};

export const PERMISSIONS: PermissionMap = {
  admin: {
    disallow: [],
    hideMenus: [],
  },
  principal: {
    // principal cannot access principals, classes, sections, settings
    disallow: [
      "/admin/principals",
      "/admin/classes",
      "/admin/sections",
      "/admin/settings",
      // in case principal has direct segment paths
      "/principal/principals",
      "/principal/classes",
      "/principal/sections",
      "/principal/settings",
    ],
    hideMenus: ["principals", "classes", "sections", "settings"],
  },
};

export const isRouteAllowed = (pathname: string, role: Role) => {
  const blocked = PERMISSIONS[role].disallow;
  return !blocked.some((prefix) => pathname.startsWith(prefix));
};

// Optional: menu registry so Sidebar can filter consistently
export type MenuKey =
  | "dashboard"
  | "students"
  | "teachers"
  | "attendance"
  | "messages"
  | "students_payments"
  | "students_marklists"
  | "payment_settings"
  | "classes"
  | "sections"
  | "academics"
  | "principals"
  | "settings"
  | "reports"
  | "medical";
