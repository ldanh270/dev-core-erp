import {
  PART_TIME_AVAILABILITY_ACTION_LABELS,
  PART_TIME_AVAILABILITY_FORM_VALIDATION,
  PART_TIME_AVAILABILITY_STATUS,
} from "@/config/entities/part-time-availability.config"
import { useUpsertMyPartTimeAvailability } from "@/hooks/attendance/use-part-time-availability"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type {
  IPartTimeAvailabilityDayForm,
  IPartTimeWeeklyAvailability,
} from "@/types/part-time-availability.types"
import {
  collectEmployeeAvailabilityIssues,
  mapAvailabilityToForm,
} from "@/utils/attendance/part-time-availability.util"

import { useCallback, useMemo, useState } from "react"

const WEEKDAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const

/** Options initializing the employee self-service part-time availability form. */
export interface IUseEmployeePartTimeAvailabilityFormOptions {
  availability: IPartTimeWeeklyAvailability | null | undefined
  weekStartKey: string
}

/**
 * Manages per-day availability intervals, free-form notes, client-side slot validation,
 * and submission/update mutations for `EmployeePartTimeAvailabilityForm`.
 *
 * @param options - Existing availability record (if any) and target ISO week start key.
 * @returns Controlled form fields, submit label metadata, mutation state, and handlers.
 */
export function useEmployeePartTimeAvailabilityForm({
  availability,
  weekStartKey,
}: IUseEmployeePartTimeAvailabilityFormOptions) {
  const { t } = useLocale()
  const upsertMutation = useUpsertMyPartTimeAvailability(weekStartKey)
  const [days, setDays] = useState<IPartTimeAvailabilityDayForm[]>(() =>
    mapAvailabilityToForm(availability),
  )
  const [note, setNote] = useState(() => availability?.note ?? "")

  const isUpdate = Boolean(availability)
  const submitLabel = isUpdate
    ? PART_TIME_AVAILABILITY_ACTION_LABELS.UPDATE
    : PART_TIME_AVAILABILITY_ACTION_LABELS.SUBMIT

  const dayLabels = useMemo(
    () =>
      new Map<number, string>(
        WEEKDAY_KEYS.map((key, index) => [index, t(`calendar.weekdaysShort.${key}`)]),
      ),
    [t],
  )

  const validationIssues = useMemo(
    () => collectEmployeeAvailabilityIssues(days, dayLabels),
    [days, dayLabels],
  )

  const handleDayChange = useCallback((dayOfWeek: number, day: IPartTimeAvailabilityDayForm) => {
    setDays((current) => current.map((entry) => (entry.dayOfWeek === dayOfWeek ? day : entry)))
  }, [])

  const handleSubmit = useCallback(async () => {
    if (validationIssues.length > 0) {
      toast.error(validationIssues[0] ?? PART_TIME_AVAILABILITY_FORM_VALIDATION.CHECK_FORM)
      return
    }

    try {
      await upsertMutation.mutateAsync({
        weekStart: weekStartKey,
        note: note.trim() || null,
        status: PART_TIME_AVAILABILITY_STATUS.SUBMITTED,
        days,
      })
      toast.success(
        isUpdate
          ? PART_TIME_AVAILABILITY_ACTION_LABELS.UPDATE_SUCCESS
          : PART_TIME_AVAILABILITY_ACTION_LABELS.SUBMIT_SUCCESS,
      )
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("attendance:partTime.employeeForm.saveError"),
      )
    }
  }, [days, isUpdate, note, t, upsertMutation, validationIssues, weekStartKey])

  return {
    days,
    note,
    setNote,
    isUpdate,
    submitLabel,
    handleDayChange,
    handleSubmit,
    isPending: upsertMutation.isPending,
  }
}
