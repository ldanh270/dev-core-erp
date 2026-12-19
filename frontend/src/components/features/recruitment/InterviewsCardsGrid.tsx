import { EmptyState, QueryState } from "@/components/common"
import { Skeleton } from "@/components/ui/skeleton"
import { useLocale } from "@/hooks/use-locale"
import type { IInterviewRound } from "@/types/recruitment.types"

import { Calendar } from "lucide-react"

import { InterviewCard } from "./InterviewCard"

/** Props for the interview cards grid presenter. */
export interface IInterviewsCardsGridProps {
  interviews: IInterviewRound[]
  isLoading: boolean
  hasFilter: boolean
  onViewDetails: (interview: IInterviewRound) => void
}

/**
 * Pure UI presentational grid rendering responsive interview cards with standardized `QueryState`.
 */
export function InterviewsCardsGrid({
  interviews,
  isLoading,
  hasFilter,
  onViewDetails,
}: IInterviewsCardsGridProps) {
  const { t } = useLocale()

  return (
    <QueryState
      data={interviews}
      isLoading={isLoading}
      loadingFallback={
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-44 w-full rounded-xl" />
          ))}
        </div>
      }
      emptyFallback={
        <EmptyState
          icon={Calendar}
          title={
            hasFilter
              ? t("recruitment:interviewsOffers.interviewsPage.empty.filteredTitle")
              : t("recruitment:interviewsOffers.interviewsPage.empty.defaultTitle")
          }
        />
      }
    >
      {(items) => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((interview) => (
            <InterviewCard
              key={interview.id}
              interview={interview}
              onClick={() => onViewDetails(interview)}
            />
          ))}
        </div>
      )}
    </QueryState>
  )
}
