import { Button } from "@/components/ui/button"
import { WORK_WEEK_DISPLAY_DAY_ORDER } from "@/config/entities/attendance.config"
import { PART_TIME_AVAILABILITY_ASSIGN_LABELS } from "@/config/entities/part-time-availability.config"
import { useAdminPartTimeAssignPanelForm } from "@/hooks/attendance/use-admin-part-time-assign-panel-form"
import { useLocale } from "@/hooks/use-locale"
import type {
  IPartTimeWeeklyAvailability,
  ISuggestPartTimeAssignment,
} from "@/types/part-time-availability.types"
import type { getWeekDates } from "@/utils/attendance/get-week-dates"

import { Loader2, Sparkles } from "lucide-react"

import { AdminPartTimeAssignDayColumn } from "./AdminPartTimeAssignDayColumn"

/** Props for the admin per-day part-time shift assignment form. */
export interface IAdminPartTimeAvailabilityAssignPanelFormProps {
  availability: IPartTimeWeeklyAvailability
  weekStartKey: string
  onAssigned?: () => void
  canAssign: boolean
  weekDates: ReturnType<typeof getWeekDates>
  dayMap: Map<number, IPartTimeWeeklyAvailability["days"][number]>
  suggestionAssignments?: ISuggestPartTimeAssignment[]
}

/**
 * Renders the seven-day assignment grid and action footer for scheduling an employee's
 * part-time shifts. Presentation only; validation and mutations live in `useAdminPartTimeAssignPanelForm`.
 *
 * @param props - Availability record, week metadata, permission flag, and optional suggestions (`IAdminPartTimeAvailabilityAssignPanelFormProps`).
 */
export function AdminPartTimeAvailabilityAssignPanelForm({
  availability,
  weekStartKey,
  onAssigned,
  canAssign,
  weekDates,
  dayMap,
  suggestionAssignments,
}: IAdminPartTimeAvailabilityAssignPanelFormProps) {
  const { t } = useLocale()
  const {
    assignments,
    dayLabels,
    isAllBusyWeek,
    hasValidationErrors,
    hasSuggestion,
    isPending,
    handleDayAssignmentChange,
    handleApplySuggestion,
    handleAssign,
  } = useAdminPartTimeAssignPanelForm({
    availability,
    weekStartKey,
    onAssigned,
    weekDates,
    dayMap,
    suggestionAssignments,
  })

  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 py-5">
        {isAllBusyWeek ? (
          <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-6 text-center">
            <p className="text-sm font-medium text-foreground">
              {PART_TIME_AVAILABILITY_ASSIGN_LABELS.ALL_BUSY_WEEK}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("attendance:partTime.assignPanel.allBusyWeekDescription")}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className="grid min-w-308 grid-cols-7 gap-3 pb-2">
              {WORK_WEEK_DISPLAY_DAY_ORDER.map((dayOfWeek) => {
                const assignment = assignments.find((entry) => entry.dayOfWeek === dayOfWeek)
                const weekDay = weekDates.find((entry) => entry.dayOfWeek === dayOfWeek)

                if (!assignment) return null

                return (
                  <AdminPartTimeAssignDayColumn
                    key={dayOfWeek}
                    dayLabel={dayLabels.get(dayOfWeek) ?? ""}
                    shortDate={weekDay?.shortDate}
                    availabilityDay={dayMap.get(dayOfWeek)}
                    assignment={assignment}
                    disabled={!canAssign}
                    onChange={(next) => {
                      handleDayAssignmentChange(dayOfWeek, next)
                    }}
                  />
                )
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 px-6 py-4">
        <p className="text-xs text-muted-foreground">
          {t("attendance:partTime.assignPanel.footerHint")}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {hasSuggestion ? (
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={!canAssign || isAllBusyWeek}
              onClick={handleApplySuggestion}
            >
              <Sparkles className="mr-1.5 size-3.5" />
              {PART_TIME_AVAILABILITY_ASSIGN_LABELS.APPLY_SUGGESTION}
            </Button>
          ) : null}
          <Button
            type="button"
            className="rounded-full"
            disabled={!canAssign || isPending || hasValidationErrors || isAllBusyWeek}
            onClick={() => {
              void handleAssign()
            }}
          >
            {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            {t("attendance:partTime.assignPanel.submitButton")}
          </Button>
        </div>
      </div>
    </>
  )
}
