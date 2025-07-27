import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { User, Class, Section } from "@/types"

interface StoreState {
  // User state
  user: User | null
  isAuthenticated: boolean

  // Academic data
  classes: Class[]
  sections: Section[]
  selectedClass: string | null
  selectedSection: string | null

  // UI state
  sidebarOpen: boolean

  // Actions
  setUser: (user: User | null) => void
  setAuthenticated: (authenticated: boolean) => void
  setClasses: (classes: Class[]) => void
  setSections: (sections: Section[]) => void
  setSelectedClass: (classId: string | null) => void
  setSelectedSection: (sectionId: string | null) => void
  setSidebarOpen: (open: boolean) => void
  logout: () => void
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      classes: [],
      sections: [],
      selectedClass: null,
      selectedSection: null,
      sidebarOpen: true,

      // Actions
      setUser: (user) => set({ user, isAuthenticated: !!user }),

      setAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),

      setClasses: (classes) => set({ classes }),

      setSections: (sections) => set({ sections }),

      setSelectedClass: (classId) => {
        set({ selectedClass: classId })
        // Clear section when class changes
        if (classId !== get().selectedClass) {
          set({ selectedSection: null })
        }
      },

      setSelectedSection: (sectionId) => set({ selectedSection: sectionId }),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          selectedClass: null,
          selectedSection: null,
        })
        // Clear localStorage
        localStorage.removeItem("access_token")
        localStorage.removeItem("refresh_token")
      },
    }),
    {
      name: "school-management-store",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        selectedClass: state.selectedClass,
        selectedSection: state.selectedSection,
        sidebarOpen: state.sidebarOpen,
      }),
    },
  ),
)
