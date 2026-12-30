import { WORK_WEEK_DISPLAY_DAY_ORDER } from "@/config/entities/attendance.config"
import {
  PART_TIME_AVAILABILITY_ASSIGN_LABELS,
  PART_TIME_AVAILABILITY_ASSIGN_VALIDATION,
} from "@/config/entities/part-time-availability.config"
import { useAssignPartTimeShifts } from "@/hooks/attendance/use-part-time-availability"
import { useLocale } from "@/hooks/use-locale"
import { schedulesApi } from "@/lib/api/attendance.api"
import { toast } from "@/lib/toast"
import type {
  IPartTimeWeeklyAvailability,
  ISuggestPartTimeAssignment,
} from "@/types/part-time-availability.types"
import type { getWeekDates } from "@/utils/attendance/get-week-dates"
import {
  type IPartTimeAssignmentDayForm,
  collectPartTimeAssignmentIssues,
  flattenPartTimeAssignments,
} from "@/utils/attendance/part-time-availability.util"
import { buildPartTimeAssignmentsFromPlannedWeek } from "@/utils/attendance/part-time-availability/build-part-time-assignments-from-planned-week.util"
import { mapSuggestionAssignmentsToForm } from "@/utils/attendance/part-time-availability/map-suggestion-assignments-to-form.util"

import { useCallback, useMemo, useState } from "react"

import { useQuery } from "@tanstack/react-query"

const WEEKDAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const

/** Options required to manage an employee's admin part-time shift assignment form. */
export interface IUseAdminPartTimeAssignPanelFormOptions {
  availability: IPartTimeWeeklyAvailability
  weekStartKey: string
  onAssigned?: () => void
  weekDates: ReturnType<typeof getWeekDates>
  dayMap: Map<number, IPartTimeWeeklyAvailability["days"][number]>
  suggestionAssignments?: ISuggestPartTimeAssignment[]
}

/**
 * Manages planned-week hydration, local slot edits, availability overlap validation,
 * suggestion pre-filling, and shift assignment submission for `AdminPartTimeAvailabilityAssignPanelForm`.
 *
 * @param options - Employee availability record, target week dates, and optional suggestions.
 * @returns Per-day form rows, weekday labels, validation flags, and action handlers.
 */
export function useAdminPartTimeAssignPanelForm({
  availability,
  weekStartKey,
  onAssigned,
  weekDates,
  dayMap,
  suggestionAssignments,
}: IUseAdminPartTimeAssignPanelFormOptions) {
  const { t } = useLocale()
  const assignMutation = useAssignPartTimeShifts(weekStartKey)
  const { data: plannedWeek } = useQuery({
    queryKey: ["employee-planned-week", availability.employeeId, weekStartKey],
    queryFn: () => schedulesApi.getEmployeePlannedWeek(availability.employeeId, weekStartKey),
  })

  const initialAssignments = useMemo(
    () => buildPartTimeAssignmentsFromPlannedWeek(availability, plannedWeek),
    [availability, plannedWeek],
  )

  const assignmentKey = `${availability.id}:${weekStartKey}`
  const [editedAssignments, setEditedAssignments] = useState<{
    key: string
    value: IPartTimeAssignmentDayForm[]
  } | null>(null)
  const [usedSuggestion, setUsedSuggestion] = useState(false)
  const assignments =
    editedAssignments?.key === assignmentKey ? editedAssignments.value : initialAssignments

  const setAssignments = useCallback(
    (
      update:
        | IPartTimeAssignmentDayForm[]
        | ((current: IPartTimeAssignmentDayForm[]) => IPartTimeAssignmentDayForm[]),
    ) => {
      setEditedAssignments((current) => {
        const currentAssignments = current?.key === assignmentKey ? current.value : assignments
        return {
          key: assignmentKey,
          value: typeof update === "function" ? update(currentAssignments) : update,
        }
      })
    },
    [assignmentKey, assignments],
  )

  const dayLabels = useMemo(
    () =>
      new Map<number, string>(
        WEEKDAY_KEYS.map((key, index) => [index, t(`calendar.weekdaysShort.${key}`)]),
      ),
    [t],
  )

  const validationIssues = useMemo(
    () => collectPartTimeAssignmentIssues(assignments, dayMap, dayLabels),
    [assignments, dayMap, dayLabels],
  )

  const isAllBusyWeek = useMemo(
    () => WORK_WEEK_DISPLAY_DAY_ORDER.every((dayOfWeek) => dayMap.get(dayOfWeek)?.isBusyAllDay),
    [dayMap],
  )

  const hasValidationErrors = validationIssues.length > 0
  const hasSuggestion = Boolean(suggestionAssignments && suggestionAssignments.length > 0)

  const handleDayAssignmentChange = useCallback(
    (dayOfWeek: number, next: IPartTimeAssignmentDayForm) => {
      setAssignments((current) =>
        current.map((entry) => (entry.dayOfWeek === dayOfWeek ? next : entry)),
      )
    },
    [setAssignments],
  )

  const handleApplySuggestion = useCallback(() => {
    if (!suggestionAssignments || suggestionAssignments.length === 0) return
    setAssignments(mapSuggestionAssignmentsToForm(suggestionAssignments))
    setUsedSuggestion(true)
    toast.success(PART_TIME_AVAILABILITY_ASSIGN_LABELS.APPLY_SUGGESTION_SUCCESS)
  }, [setAssignments, suggestionAssignments])

  const handleAssign = useCallback(async () => {
    if (isAllBusyWeek) {
      toast.error(PART_TIME_AVAILABILITY_ASSIGN_LABELS.ALL_BUSY_WEEK)
      return
    }

    if (hasValidationErrors) {
      toast.error(validationIssues[0] ?? PART_TIME_AVAILABILITY_ASSIGN_VALIDATION.CHECK_ASSIGNMENTS)
      return
    }

    try {
      const result = await assignMutation.mutateAsync({
        id: availability.id,
        assignments: flattenPartTimeAssignments(assignments, weekDates),
        suggestionDecision: usedSuggestion ? "edited" : "manual",
      })
      if (result.assigned === 0) {
        toast.success(PART_TIME_AVAILABILITY_ASSIGN_LABELS.CLEAR_WEEK_SUCCESS)
      } else {
        toast.success(
          t("attendance:partTime.assignPanel.assignSuccess", {
            assigned: result.assigned,
            skipped: result.skipped,
          }),
        )
      }
      setEditedAssignments(null)
      onAssigned?.()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("attendance:partTime.assignPanel.assignError"),
      )
    }
  }, [
    assignMutation,
    assignments,
    availability.id,
    hasValidationErrors,
    isAllBusyWeek,
    onAssigned,
    t,
    usedSuggestion,
    validationIssues,
    weekDates,
  ])

  return {
    assignments,
    dayLabels,
    isAllBusyWeek,
    hasValidationErrors,
    hasSuggestion,
    isPending: assignMutation.isPending,
    handleDayAssignmentChange,
    handleApplySuggestion,
    handleAssign,
  }
}
