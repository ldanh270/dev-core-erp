import { SYSTEM_CONFIG } from "@/config/system.config"

import { create } from "zustand"
import { persist } from "zustand/middleware"

/** Zustand store state for sidebar collapse preference. */
interface ISidebarState {
  isCollapsed: boolean
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
}

/** Persisted client store controlling sidebar collapsed/expanded state. */
export const useSidebarStore = create<ISidebarState>()(
  persist(
    (set) => ({
      isCollapsed: false,
      toggleSidebar: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ isCollapsed: collapsed }),
    }),
    {
      name: SYSTEM_CONFIG.STORAGE_KEYS.SIDEBAR_STATE,
    },
  ),
)
