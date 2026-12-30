import { SUBSYSTEMS } from "@/config/subsystem.config"
import { useSubsystemStore } from "@/store/subsystem-store"

import { useEffect } from "react"

import { useLocation } from "react-router-dom"

/**
 * Keeps the active ERP subsystem store synchronized with the current browser route pathname.
 */
export function useSyncActiveSubsystem(): void {
  const location = useLocation()
  const { setActiveSubsystem } = useSubsystemStore()

  useEffect(() => {
    const currentPath = location.pathname
    const matchedSubsystem = SUBSYSTEMS.find(
      (sub) =>
        currentPath.startsWith(sub.routePrefix) ||
        sub.sidebarItems.some((item) => currentPath.startsWith(item.path.split("?")[0])),
    )
    if (matchedSubsystem) {
      setActiveSubsystem(matchedSubsystem.id)
    }
  }, [location.pathname, setActiveSubsystem])
}
