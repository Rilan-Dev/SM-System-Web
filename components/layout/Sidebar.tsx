"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useStore } from "@/store/useStore";
import {
  Users,
  UserPlus,
  GraduationCap,
  ClipboardList,
  CreditCard,
  LogOut,
  Home,
  BookOpen,
  Settings,
  BarChart3,
  FileText,
  Calendar,
  Heart,
  MessageSquare,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface NavigationItem {
  name: string;
  href?: string;
  icon: any;
  children?: NavigationItem[];
}

const navigation: NavigationItem[] = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: Home,
  },
  {
    name: "Students",
    icon: Users,
    children: [
      {
        name: "Register Student",
        href: "/admin/students/register",
        icon: UserPlus,
      },
      {
        name: "Manage Students",
        href: "/admin/students/manage",
        icon: Users,
      },
      {
        name: "Payments & Medical",
        href: "/admin/students/payments-medical",
        icon: CreditCard,
      },
    ],
  },
  {
    name: "Teachers",
    icon: GraduationCap,
    children: [
      {
        name: "Manage Teachers",
        href: "/admin/teachers/manage",
        icon: GraduationCap,
      },
    ],
  },
  {
    name: "Attendance",
    href: "/admin/attendance",
    icon: ClipboardList,
  },
  // {
  //   name: "Reports",
  //   icon: BarChart3,
  //   children: [
  //     {
  //       name: "Student Reports",
  //       href: "/admin/reports/students",
  //       icon: FileText,
  //     },
  //     {
  //       name: "Financial Reports",
  //       href: "/admin/reports/financial",
  //       icon: CreditCard,
  //     },
  //     {
  //       name: "Attendance Reports",
  //       href: "/admin/reports/attendance",
  //       icon: ClipboardList,
  //     },
  //   ],
  // },
  // {
  //   name: "Classes",
  //   icon: BookOpen,
  //   children: [
  //     {
  //       name: "Manage Classes",
  //       href: "/admin/classes/manage",
  //       icon: BookOpen,
  //     },
  //     {
  //       name: "Academic Years",
  //       href: "/admin/classes/academic-years",
  //       icon: Calendar,
  //     },
  //   ],
  // },
  // {
  //   name: "Medical",
  //   icon: Heart,
  //   children: [
  //     {
  //       name: "Health Records",
  //       href: "/admin/medical/records",
  //       icon: Heart,
  //     },
  //     {
  //       name: "Emergency Contacts",
  //       href: "/admin/medical/contacts",
  //       icon: Heart,
  //     },
  //   ],
  // },
  // {
  //   name: "Messages",
  //   href: "/admin/messages",
  //   icon: MessageSquare,
  // },
  // {
  //   name: "Settings",
  //   href: "/admin/settings",
  //   icon: Settings,
  // },
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useStore();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    // logout();
    // router.push("/login");
  };

  const toggleExpanded = (itemName: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemName)
        ? prev.filter((name) => name !== itemName)
        : [...prev, itemName]
    );
  };

  const isItemActive = (item: NavigationItem): boolean => {
    if (item.href) {
      return pathname === item.href;
    }
    if (item.children) {
      return item.children.some((child) => pathname === child.href);
    }
    return false;
  };

  const isChildActive = (href: string): boolean => {
    return pathname === href;
  };

  const renderNavigationItem = (item: NavigationItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.name);
    const isActive = isItemActive(item);

    if (hasChildren) {
      return (
        <div key={item.name} className="space-y-1">
          <button
            onClick={() => toggleExpanded(item.name)}
            className={cn(
              "group flex w-full items-center justify-between px-2 py-2 text-sm font-medium rounded-md transition-all duration-200",
              isActive
                ? "bg-gray-800 text-white"
                : "text-gray-300 hover:bg-gray-700 hover:text-white"
            )}
          >
            <div className="flex items-center">
              <item.icon
                className={cn(
                  "mr-3 h-5 w-5 flex-shrink-0 transition-colors duration-200",
                  isActive
                    ? "text-white"
                    : "text-gray-400 group-hover:text-white"
                )}
              />
              {item.name}
            </div>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>

          {isExpanded && (
            <div className="ml-4 space-y-1 border-l border-gray-700 pl-4">
              {item.children?.map((child) => (
                <Link
                  key={child.name}
                  href={child.href!}
                  className={cn(
                    "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-all duration-200",
                    isChildActive(child.href!)
                      ? "bg-gray-800 text-white border-l-2 border-blue-500"
                      : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  )}
                >
                  <child.icon
                    className={cn(
                      "mr-3 h-4 w-4 flex-shrink-0 transition-colors duration-200",
                      isChildActive(child.href!)
                        ? "text-white"
                        : "text-gray-400 group-hover:text-white"
                    )}
                  />
                  {child.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        key={item.name}
        href={item.href!}
        className={cn(
          "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-all duration-200",
          isActive
            ? "bg-gray-800 text-white"
            : "text-gray-300 hover:bg-gray-700 hover:text-white"
        )}
      >
        <item.icon
          className={cn(
            "mr-3 h-5 w-5 flex-shrink-0 transition-colors duration-200",
            isActive ? "text-white" : "text-gray-400 group-hover:text-white"
          )}
        />
        {item.name}
      </Link>
    );
  };

  return (
    <div className="flex h-full w-64 flex-col bg-gray-900 shadow-lg">
      {/* Header */}
      <div className="flex h-16 items-center justify-center bg-gray-800 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <BookOpen className="h-8 w-8 text-blue-400" />
          <h1 className="text-xl font-bold text-white">School Admin</h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-2 py-4 overflow-y-auto">
        {navigation.map((item) => renderNavigationItem(item))}
      </nav>

      {/* User Profile & Logout */}
      <div className="border-t border-gray-700 p-4">
        <div className="flex items-center mb-4">
          <div className="flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="text-sm font-medium text-white">
                {user?.first_name?.charAt(0) || "A"}
              </span>
            </div>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-white">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
          </div>
        </div>
        <Button
          onClick={handleLogout}
          variant="outline"
          size="sm"
          className="w-full bg-transparent border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white hover:border-gray-500 transition-all duration-200"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
}
