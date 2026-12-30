import { PageCard } from "@/components/common"
import { CalendarGrid } from "@/components/features/attendance/calendar/CalendarGrid"
import { CalendarLegend } from "@/components/features/attendance/calendar/CalendarLegend"
import { WeekPickerActions } from "@/components/features/attendance/calendar/WeekPickerActions"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { CalendarTab } from "@/config/rules/calendar.config"
import { useWeeklyScheduleCalendar } from "@/hooks/attendance/use-weekly-schedule-calendar"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

/** Props controlling layout density, tab switching, and shift display for `WeeklyScheduleCalendar`. */
export interface IWeeklyScheduleCalendarProps {
  className?: string
  compact?: boolean
  showAllShifts?: boolean
  showTabs?: boolean
  title?: string
  view?: CalendarTab
}

/**
 * Renders the authenticated employee's weekly planned/actual attendance calendar card
 * with week navigation, optional view tabs, legend, and day grid.
 * Presentation only; schedule queries and holiday matching live in `useWeeklyScheduleCalendar`.
 *
 * @param props - Optional layout density, title, and tab mode overrides (`IWeeklyScheduleCalendarProps`).
 */
export function WeeklyScheduleCalendar({
  className,
  compact = false,
  showAllShifts = false,
  showTabs = false,
  title,
  view = "planned",
}: IWeeklyScheduleCalendarProps) {
  const { t } = useLocale()
  const resolvedTitle = title ?? t("attendance:scannerCalendar.calendar.defaultTitle")
  const {
    selectedTab,
    activeTab,
    weekDays,
    todayDayOfWeek,
    weekStartIso,
    weekRangeLabel,
    setWeekStart,
    handleTabChange,
    scheduleDaysByDay,
    recordsByDate,
    holidaysByDate,
    activeShifts,
    isCalendarLoading,
    isCalendarEmpty,
  } = useWeeklyScheduleCalendar({ showAllShifts, showTabs, view })

  return (
    <PageCard
      padding="sm"
      title={resolvedTitle}
      headerAction={
        <WeekPickerActions
          weekStartIso={weekStartIso}
          weekRangeLabel={weekRangeLabel}
          onWeekStartChange={setWeekStart}
        />
      }
      className={cn("min-h-0", className)}
      bodyClassName="flex min-h-0 flex-col gap-3"
    >
      {showTabs ? (
        <Tabs value={selectedTab} onValueChange={handleTabChange} className="shrink-0">
          <TabsList className="bg-secondary/50">
            <TabsTrigger value="planned">
              {t("attendance:scannerCalendar.calendar.tabs.planned")}
            </TabsTrigger>
            <TabsTrigger value="actual">
              {t("attendance:scannerCalendar.calendar.tabs.actual")}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      ) : null}

      <CalendarLegend activeTab={activeTab} showAllShifts={showAllShifts} />

      <CalendarGrid
        weekDays={weekDays}
        todayDayOfWeek={todayDayOfWeek}
        activeTab={activeTab}
        showAllShifts={showAllShifts}
        isLoading={isCalendarLoading}
        isEmpty={isCalendarEmpty}
        compact={compact}
        scheduleDaysByDay={scheduleDaysByDay}
        recordsByDate={recordsByDate}
        holidaysByDate={holidaysByDate}
        activeShifts={activeShifts}
      />
    </PageCard>
  )
}
