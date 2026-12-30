import { useLocale } from "@/hooks/use-locale"
import { useAuthStore } from "@/store/auth-store"

import { useMemo } from "react"

/** Assigned shift summary displayed on the personal overview dashboard. */
export interface IShiftInfo {
  checkInTime: string
  checkOutTime: string
  hoursWorked: string
  totalHours: string
  progressPercentage: number
  status: string
}

const WEEKDAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const

/** Fetches aggregated personal and operational KPI metrics for the main overview dashboard. */
export function useDashboard() {
  const user = useAuthStore((state) => state.user)
  const { t } = useLocale()

  const todayFormatted = useMemo(() => {
    const today = new Date()
    const dayKey = WEEKDAY_KEYS.at(today.getDay()) ?? "sun"
    const dayName = t(`calendar.weekdaysFull.${dayKey}`)
    const dd = String(today.getDate()).padStart(2, "0")
    const mm = String(today.getMonth() + 1).padStart(2, "0")
    const yyyy = today.getFullYear()
    return `${dayName}, ${dd}/${mm}/${yyyy}`
  }, [t])

  // In a real application, this would fetch from an API or use store values.
  const shiftInfo = useMemo<IShiftInfo>(
    () => ({
      checkInTime: "08:33",
      checkOutTime: "12:07",
      hoursWorked: "02:34",
      totalHours: "08:00",
      progressPercentage: 32, // 2h34m / 8h
      status: t("dashboard.checkedOut"),
    }),
    [t],
  )

  return {
    user,
    todayFormatted,
    shiftInfo,
  }
}
