import { StatCard } from "@/components/common"

import type { LucideIcon } from "lucide-react"

interface IAttendanceSummaryStatCardProps {
  title: string
  value: string | number
  description: string
  icon: LucideIcon
}

/**
 * Presentational KPI stat tile summarizing one attendance metric (present days, late minutes, OT).
 */
export function AttendanceSummaryStatCard({
  title,
  value,
  description,
  icon,
}: IAttendanceSummaryStatCardProps) {
  return <StatCard label={title} value={value} description={description} icon={icon} />
}
