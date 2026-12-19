import { StatCard } from "@/components/common"

import type { LucideIcon } from "lucide-react"

interface IAttendanceSummaryStatCardProps {
  title: string
  value: string | number
  description: string
  icon: LucideIcon
}

export function AttendanceSummaryStatCard({
  title,
  value,
  description,
  icon,
}: IAttendanceSummaryStatCardProps) {
  return <StatCard label={title} value={value} description={description} icon={icon} />
}
