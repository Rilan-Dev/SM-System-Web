// /store/useStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, Class, Section } from "@/types";
import Cookies from "js-cookie";

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

interface StoreState extends AuthState {
  // Auth actions
  login: (authData: {
    user: User;
    token: string;
    refreshToken: string;
  }) => void;
  logout: () => void;
  setUser: (user: User | null) => void;

  // Classes and Sections
  classes: Class[];
  sections: Section[];
  setClasses: (classes: Class[]) => void;
  setSections: (sections: Section[]) => void;

  setAuthenticated: (authenticated: boolean) => void;

  // Selected filters
  selectedClass: string | null;
  selectedSection: string | null;
  setSelectedClass: (classId: string | null) => void;
  setSelectedSection: (sectionId: string | null) => void;

  // UI state
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      // Auth state
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,

      // Auth actions
      login: ({ user, token, refreshToken }) => {
        // Store in cookies (secure & httpOnly if set on server)
        Cookies.set("access_token", token, {
          secure: true,
          sameSite: "strict",
        });
        Cookies.set("refresh_token", refreshToken, {
          secure: true,
          sameSite: "strict",
        });
        Cookies.set("user", JSON.stringify(user), {
          secure: true,
          sameSite: "strict",
        });

        set({
          user,
          token,
          refreshToken,
          isAuthenticated: true,
        });
      },

      logout: () => {
        Cookies.remove("access_token");
        Cookies.remove("refresh_token");
        Cookies.remove("user");

        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
        });
      },

      setUser: (user) => {
        if (user) {
          Cookies.set("user", JSON.stringify(user));
        } else {
          Cookies.remove("user");
        }
        set({ user });
      },

      setAuthenticated: (authenticated) =>
        set({ isAuthenticated: authenticated }),

      // Classes and Sections
      classes: [],
      sections: [],
      setClasses: (classes) => set({ classes }),
      setSections: (sections) => set({ sections }),

      // Selected filters
      selectedClass: null,
      selectedSection: null,
      setSelectedClass: (classId) => set({ selectedClass: classId }),
      setSelectedSection: (sectionId) => set({ selectedSection: sectionId }),

      // UI state
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: "school-management-store",
      // Only persist minimal UI state in localStorage
      partialize: (state) => ({
        selectedClass: state.selectedClass,
        selectedSection: state.selectedSection,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);

// Separate auth store hook
export const useAuthStore = () => {
  const {
    user,
    token,
    refreshToken,
    isAuthenticated,
    setAuthenticated,
    login,
    logout,
    setUser,
  } = useStore();
  return {
    user,
    token,
    refreshToken,
    isAuthenticated,
    setAuthenticated,
    login,
    logout,
    setUser,
  };
};
