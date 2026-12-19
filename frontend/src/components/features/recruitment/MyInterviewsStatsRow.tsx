import { StatCard } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

import { Calendar as CalendarIcon, CheckCircle2, Clock, Layers } from "lucide-react"

export interface IMyInterviewsStatsRowProps {
  totalCount: number
  todayCount: number
  pendingCount: number
  completedCount: number
}

/**
 * Pure UI presenter rendering quick summary statistic cards via shared `StatCard`.
 */
export function MyInterviewsStatsRow({
  totalCount,
  todayCount,
  pendingCount,
  completedCount,
}: IMyInterviewsStatsRowProps) {
  const { t } = useLocale()

  const items = [
    {
      id: "total",
      label: t("recruitment:interviewsOffers.myInterviews.stats.totalLabel"),
      value: totalCount,
      description: t("recruitment:interviewsOffers.myInterviews.stats.totalSubtitle"),
      icon: Layers,
      iconClassName: "bg-primary/10 text-primary",
    },
    {
      id: "today",
      label: t("recruitment:interviewsOffers.myInterviews.stats.todayLabel"),
      value: todayCount,
      description: t("recruitment:interviewsOffers.myInterviews.stats.todaySubtitle"),
      icon: Clock,
      iconClassName: "bg-warning/10 text-warning",
      valueClassName: "text-warning",
    },
    {
      id: "upcoming",
      label: t("recruitment:interviewsOffers.myInterviews.stats.upcomingLabel"),
      value: pendingCount,
      description: t("recruitment:interviewsOffers.myInterviews.stats.upcomingSubtitle"),
      icon: CalendarIcon,
      iconClassName: "bg-info/10 text-info",
      valueClassName: "text-info",
    },
    {
      id: "completed",
      label: t("recruitment:interviewsOffers.myInterviews.stats.completedLabel"),
      value: completedCount,
      description: t("recruitment:interviewsOffers.myInterviews.stats.completedSubtitle"),
      icon: CheckCircle2,
      iconClassName: "bg-success/10 text-success",
      valueClassName: "text-success",
    },
  ]

  return (
    <div className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <StatCard
          key={item.id}
          label={item.label}
          value={item.value}
          description={item.description}
          icon={item.icon}
          iconClassName={item.iconClassName}
          valueClassName={item.valueClassName}
        />
      ))}
    </div>
  )
}
