import { StatCard as SharedStatCard } from "@/components/common"

import type { LucideIcon } from "lucide-react"

/** Props accepted by `StatCard`. */
export interface IStatCardProps {
  title: string
  value: number | string
  description?: string
  icon: LucideIcon
  onClick?: () => void
}

/** Metric summary card rendered on the recruitment dashboard via shared `StatCard`. */
export function StatCard({ title, value, description, icon, onClick }: IStatCardProps) {
  return (
    <SharedStatCard
      label={title}
      value={value}
      description={description}
      icon={icon}
      onClick={onClick}
    />
  )
}
