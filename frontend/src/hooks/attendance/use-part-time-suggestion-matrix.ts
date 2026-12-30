import { useAssignPartTimeShifts } from "@/hooks/attendance/use-part-time-availability"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { ISuggestPartTimeEmployeeSuggestion } from "@/types/part-time-availability.types"

import { useCallback, useMemo, useState } from "react"

const WEEKDAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const

/** Options controlling selection and bulk confirmation for `usePartTimeSuggestionMatrix`. */
export interface IUsePartTimeSuggestionMatrixOptions {
  weekStartKey: string
  suggestions: ISuggestPartTimeEmployeeSuggestion[]
}

/**
 * Manages row selection state, per-day assignment label indexing, and parallel
 * bulk confirmation mutations for `PartTimeSuggestionMatrix`.
 *
 * @param options - Target ISO week key and suggested employee shift rows.
 * @returns Selected IDs, formatted weekday/assignment lookup maps, mutation state, and handlers.
 */
export function usePartTimeSuggestionMatrix({
  weekStartKey,
  suggestions,
}: IUsePartTimeSuggestionMatrixOptions) {
  const { t } = useLocale()
  const assignMutation = useAssignPartTimeShifts(weekStartKey)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(suggestions.map((suggestion) => suggestion.availabilityId)),
  )

  const dayLabels = useMemo(
    () =>
      new Map<number, string>(
        WEEKDAY_KEYS.map((key, index) => [index, t(`calendar.weekdaysShort.${key}`)]),
      ),
    [t],
  )

  const assignmentsByEmployeeDay = useMemo(() => {
    const result = new Map<string, string>()
    for (const suggestion of suggestions) {
      for (const assignment of suggestion.assignments) {
        const key = `${suggestion.availabilityId}:${assignment.dayOfWeek}`
        const existing = result.get(key)
        const label = `${assignment.startTime}–${assignment.endTime}`
        result.set(key, existing ? `${existing}, ${label}` : label)
      }
    }
    return result
  }, [suggestions])

  const toggle = useCallback((availabilityId: string) => {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(availabilityId)) next.delete(availabilityId)
      else next.add(availabilityId)
      return next
    })
  }, [])

  const confirmSelected = useCallback(async () => {
    const selected = suggestions.filter((item) => selectedIds.has(item.availabilityId))
    if (selected.length === 0) return
    try {
      await Promise.all(
        selected.map((suggestion) =>
          assignMutation.mutateAsync({
            id: suggestion.availabilityId,
            suggestionDecision: "accepted",
            assignments: suggestion.assignments.map((assignment) => ({
              dayOfWeek: assignment.dayOfWeek,
              startTime: assignment.startTime,
              endTime: assignment.endTime,
            })),
          }),
        ),
      )
      toast.success(
        t("attendance:partTime.suggestionMatrix.confirmSuccess", { count: selected.length }),
      )
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("attendance:partTime.suggestionMatrix.confirmError"),
      )
    }
  }, [assignMutation, selectedIds, suggestions, t])

  return {
    selectedIds,
    dayLabels,
    assignmentsByEmployeeDay,
    isPending: assignMutation.isPending,
    toggle,
    confirmSelected,
  }
}
