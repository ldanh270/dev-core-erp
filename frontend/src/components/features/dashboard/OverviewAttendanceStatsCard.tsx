import { OverviewCollapsibleCard } from "@/components/features/dashboard/OverviewCollapsibleCard"
import { useAttendanceRecords } from "@/hooks/attendance/use-attendance"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import { formatDateParam } from "@/utils/attendance/format-date-param"
import { formatHours } from "@/utils/attendance/format-hours"
import { getMonthRange } from "@/utils/attendance/get-month-range"

import {
  CalendarCheck,
  CalendarX2,
  Clock,
  Hourglass,
  Loader2,
  LogOut,
  type LucideIcon,
  UserX,
} from "lucide-react"

interface IMetricTile {
  id: string
  label: string
  value: string | number
  icon: LucideIcon
  iconWrapClass: string
}

/**
 * Compact 2x3 grid of the employee's current-month attendance metrics,
 * reusing `useAttendanceRecords`, `getMonthRange`, and `formatHours`.
 */
export function OverviewAttendanceStatsCard() {
  const { t } = useLocale()
  const now = new Date()
  const todayKey = formatDateParam(now)
  const { startDate, endDate } = getMonthRange(now.getFullYear(), now.getMonth())

  const { data: records, isLoading } = useAttendanceRecords({
    startDate,
    endDate,
    personalOnly: true,
  })

  const workedShiftCount =
    records?.filter((record) => record.checkInAt && record.checkOutAt).length ?? 0
  const lateCount = records?.filter((record) => record.status === "LATE").length ?? 0
  const earlyLeaveCount = records?.filter((record) => record.earlyLeaveMinutes > 0).length ?? 0
  const totalOvertimeMinutes =
    records?.reduce((sum, record) => sum + record.overtimeMinutes, 0) ?? 0
  const absentCount = records?.filter((record) => record.status === "ABSENT").length ?? 0
  const missedCheckoutCount =
    records?.filter(
      (record) => record.checkInAt && !record.checkOutAt && record.date.slice(0, 10) < todayKey,
    ).length ?? 0

  const tiles: IMetricTile[] = [
    {
      id: "worked",
      label: t("common:overview.actualWorkDays"),
      value: workedShiftCount,
      icon: CalendarCheck,
      iconWrapClass: "bg-success/10 text-success",
    },
    {
      id: "late",
      label: t("common:overview.lateCount"),
      value: lateCount,
      icon: Clock,
      iconWrapClass: "bg-destructive/10 text-destructive",
    },
    {
      id: "earlyLeave",
      label: t("common:overview.earlyLeaveCount"),
      value: earlyLeaveCount,
      icon: LogOut,
      iconWrapClass: "bg-primary/10 text-primary",
    },
    {
      id: "overtime",
      label: t("common:overview.overtimeHours"),
      value: totalOvertimeMinutes > 0 ? formatHours(totalOvertimeMinutes) : 0,
      icon: Hourglass,
      iconWrapClass: "bg-info/10 text-info",
    },
    {
      id: "absent",
      label: t("common:overview.absentCount"),
      value: absentCount,
      icon: UserX,
      iconWrapClass: "bg-warning/10 text-warning",
    },
    {
      id: "missedCheckout",
      label: t("common:overview.missedCheckoutCount"),
      value: missedCheckoutCount,
      icon: CalendarX2,
      iconWrapClass: "bg-destructive/10 text-destructive",
    },
  ]

  return (
    <OverviewCollapsibleCard title={t("common:overview.attendanceStatsTitle")}>
      {isLoading ? (
        <div className="flex h-36 items-center justify-center">
          <Loader2 className="size-5 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {tiles.map((tile) => {
            const Icon = tile.icon
            return (
              <div
                key={tile.id}
                className="rounded-lg border border-border/70 bg-card p-3 transition-colors hover:bg-muted/30"
              >
                <div
                  className={cn(
                    "mb-2 flex size-7 items-center justify-center rounded-md",
                    tile.iconWrapClass,
                  )}
                >
                  <Icon className="size-4" />
                </div>
                <p className="text-lg/tight font-bold text-foreground tabular-nums">{tile.value}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground" title={tile.label}>
                  {tile.label}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </OverviewCollapsibleCard>
  )
}
