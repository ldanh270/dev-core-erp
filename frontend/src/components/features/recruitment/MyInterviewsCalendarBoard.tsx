import {
  BoardCard,
  BoardColumn,
  BoardColumnHeader,
  BoardView,
  StatusPill,
} from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  INTERVIEW_FORMAT_LABELS,
  INTERVIEW_ROUND_STATUS,
} from "@/config/entities/recruitment.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IInterviewRound } from "@/types/recruitment.types"

import { format, isSameDay, isToday } from "date-fns"
import { ChevronLeft, ChevronRight, Clock, MapPin, Search, Video } from "lucide-react"

const WEEKDAY_KEYS = [
  "recruitment:interviewsOffers.myInterviews.calendar.weekdays.mon",
  "recruitment:interviewsOffers.myInterviews.calendar.weekdays.tue",
  "recruitment:interviewsOffers.myInterviews.calendar.weekdays.wed",
  "recruitment:interviewsOffers.myInterviews.calendar.weekdays.thu",
  "recruitment:interviewsOffers.myInterviews.calendar.weekdays.fri",
  "recruitment:interviewsOffers.myInterviews.calendar.weekdays.sat",
  "recruitment:interviewsOffers.myInterviews.calendar.weekdays.sun",
] as const

function getStatusPillInfo(status: string) {
  if (status === INTERVIEW_ROUND_STATUS.COMPLETED) {
    return {
      labelKey: "recruitment:interviewsOffers.myInterviews.calendar.statusDone" as const,
      variant: "success" as const,
    }
  }
  if (status === INTERVIEW_ROUND_STATUS.CANCELLED) {
    return {
      labelKey: "recruitment:interviewsOffers.myInterviews.calendar.statusCancelled" as const,
      variant: "danger" as const,
    }
  }
  return {
    labelKey: "recruitment:interviewsOffers.myInterviews.calendar.statusPending" as const,
    variant: "info" as const,
  }
}

function MyInterviewCalendarCard({
  interview,
  onSelect,
}: {
  interview: IInterviewRound
  onSelect: (interview: IInterviewRound) => void
}) {
  const { t } = useLocale()
  const pill = getStatusPillInfo(interview.status)

  return (
    <BoardCard
      onClick={() => {
        onSelect(interview)
      }}
      className="p-2.5 space-y-2"
    >
      <div className="flex items-center justify-between gap-1">
        <span
          className={cn(TYPOGRAPHY.BOARD_CARD_SUB, "font-semibold text-primary truncate max-w-30")}
        >
          {interview.title}
        </span>
        <div
          className={cn(
            TYPOGRAPHY.BOARD_CARD_TIME,
            "flex items-center gap-1 text-muted-foreground shrink-0",
          )}
        >
          <Clock className="size-3 text-warning shrink-0" />
          <span>
            {interview.scheduledAt ? format(new Date(interview.scheduledAt), "HH:mm") : "--:--"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <div className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary shrink-0">
          {interview.application?.candidate?.fullName?.charAt(0) ?? "U"}
        </div>
        <span className={cn(TYPOGRAPHY.BOARD_CARD_TITLE, "truncate")}>
          {interview.application?.candidate?.fullName}
        </span>
      </div>

      <div
        className={cn(
          TYPOGRAPHY.BOARD_CARD_SUB,
          "flex items-center justify-between pt-1.5 border-t border-border/30",
        )}
      >
        <div className="flex items-center gap-1 min-w-0">
          {interview.format === "VIDEO_CALL" ? (
            <Video className="size-3 text-info shrink-0" />
          ) : (
            <MapPin className="size-3 text-success shrink-0" />
          )}
          <span className="truncate">
            {new Map(Object.entries(INTERVIEW_FORMAT_LABELS)).get(interview.format) ??
              interview.format}
          </span>
        </div>
        <StatusPill label={t(pill.labelKey)} variant={pill.variant} />
      </div>
    </BoardCard>
  )
}

function MyInterviewCalendarColumn({
  day,
  dayIndex,
  interviews,
  isLoading,
  onSelectInterview,
}: {
  day: Date
  dayIndex: number
  interviews: IInterviewRound[]
  isLoading: boolean
  onSelectInterview: (interview: IInterviewRound) => void
}) {
  const { t } = useLocale()
  const dayIsToday = isToday(day)
  const dayInterviews = interviews.filter(
    (i) => i.scheduledAt && isSameDay(new Date(i.scheduledAt), day),
  )

  const dayKey = WEEKDAY_KEYS.at(dayIndex % WEEKDAY_KEYS.length)
  const dayLabel = dayKey ? t(dayKey) : ""

  return (
    <BoardColumn
      isHighlighted={dayIsToday}
      scrollType="always"
      className="flex-1 min-w-44 h-full"
      header={
        <BoardColumnHeader
          title={dayLabel}
          actions={
            <span
              className={cn(
                "flex size-6 items-center justify-center rounded-full text-xs font-bold shrink-0",
                dayIsToday ? "bg-primary text-primary-foreground shadow-xs" : "text-foreground",
              )}
            >
              {format(day, "d")}
            </span>
          }
        />
      }
      isEmpty={!isLoading && dayInterviews.length === 0}
      emptyState={<span>{t("recruitment:interviewsOffers.myInterviews.calendar.emptyDay")}</span>}
    >
      {isLoading ? (
        <div className="py-4 text-center text-xs text-muted-foreground">
          {t("recruitment:interviewsOffers.common.loadingShort")}
        </div>
      ) : (
        dayInterviews.map((interview) => (
          <MyInterviewCalendarCard
            key={interview.id}
            interview={interview}
            onSelect={onSelectInterview}
          />
        ))
      )}
    </BoardColumn>
  )
}

export interface IMyInterviewsCalendarBoardProps {
  weekDays: Date[]
  interviews: IInterviewRound[]
  isLoading: boolean
  searchQuery: string
  onSearchChange: (value: string) => void
  onPrevWeek: () => void
  onNextWeek: () => void
  onCurrentWeek: () => void
  onSelectInterview: (interview: IInterviewRound) => void
}

/**
 * Pure UI presentational component rendering weekly calendar columns
 * of scheduled interviews with search filtering and week navigation.
 */
export function MyInterviewsCalendarBoard({
  weekDays,
  interviews,
  isLoading,
  searchQuery,
  onSearchChange,
  onPrevWeek,
  onNextWeek,
  onCurrentWeek,
  onSelectInterview,
}: IMyInterviewsCalendarBoardProps) {
  const { t } = useLocale()
  const startDay = weekDays.at(0)
  const endDay = weekDays.at(6)

  return (
    <BoardView
      layout="stretch"
      scrollType="always"
      toolbarLeft={
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={onPrevWeek}
            className="size-8 rounded-full p-0 transition-colors hover:bg-secondary"
            aria-label={t("recruitment:interviewsOffers.myInterviews.calendar.prevWeekAria")}
          >
            <ChevronLeft className="size-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onCurrentWeek}
            className="h-8 rounded-full px-3 text-xs font-bold border-border/80 hover:bg-secondary"
          >
            {t("recruitment:interviewsOffers.myInterviews.calendar.todayButton")}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onNextWeek}
            className="size-8 rounded-full p-0 transition-colors hover:bg-secondary"
            aria-label={t("recruitment:interviewsOffers.myInterviews.calendar.nextWeekAria")}
          >
            <ChevronRight className="size-4" />
          </Button>

          {startDay && endDay && (
            <span className="text-sm font-bold text-foreground">
              {t("recruitment:interviewsOffers.myInterviews.calendar.weekRange", {
                start: format(startDay, "dd/MM/yyyy"),
                end: format(endDay, "dd/MM/yyyy"),
              })}
            </span>
          )}
        </>
      }
      toolbarRight={
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("recruitment:interviewsOffers.myInterviews.calendar.searchPlaceholder")}
            className="h-8 rounded-full pl-8 text-xs"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value)
            }}
          />
        </div>
      }
      legend={
        <>
          <span className="font-bold text-foreground">
            {t("recruitment:interviewsOffers.myInterviews.calendar.legendLabel")}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-info" />
            <span>{t("recruitment:interviewsOffers.myInterviews.calendar.legendUpcoming")}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-success" />
            <span>{t("recruitment:interviewsOffers.myInterviews.calendar.legendCompleted")}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-destructive" />
            <span>{t("recruitment:interviewsOffers.myInterviews.calendar.legendCancelled")}</span>
          </div>
        </>
      }
      footerText={t("recruitment:interviewsOffers.myInterviews.calendar.footerHint")}
    >
      {weekDays.map((day, idx) => (
        <MyInterviewCalendarColumn
          key={day.toISOString()}
          day={day}
          dayIndex={idx}
          interviews={interviews}
          isLoading={isLoading}
          onSelectInterview={onSelectInterview}
        />
      ))}
    </BoardView>
  )
}
