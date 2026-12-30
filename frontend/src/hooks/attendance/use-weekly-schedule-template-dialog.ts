import { useShifts } from "@/hooks/attendance/use-shifts"
import {
  useCreateWeeklyScheduleTemplate,
  useUpdateWeeklyScheduleTemplate,
} from "@/hooks/attendance/use-weekly-schedule-templates"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { IWeeklyScheduleTemplate, IWeeklyScheduleTemplateWeek } from "@/types/attendance.types"
import { buildEmptyTemplateWeeks } from "@/utils/attendance/build-empty-template-weeks"

import { type FormEvent, useCallback, useMemo, useState } from "react"

const MIN_CYCLE_WEEKS = 1
const MAX_CYCLE_WEEKS = 12

/**
 * Fetches active working shifts for selection inside `WeeklyScheduleTemplateDialog`.
 *
 * @param editing - Existing template being edited, or `null` when creating a new template.
 * @returns Active shift options and a remount key isolating form state per template.
 */
export function useWeeklyScheduleTemplateDialog(editing: IWeeklyScheduleTemplate | null) {
  const { data: shifts = [] } = useShifts()
  const activeShifts = useMemo(() => shifts.filter((shift) => shift.isActive), [shifts])
  const formKey = editing?.id ?? "new"

  return {
    activeShifts,
    formKey,
  }
}

/** Options required to manage weekly schedule template creation and editing state. */
export interface IUseWeeklyScheduleTemplateFormOptions {
  editing: IWeeklyScheduleTemplate | null
  onOpenChange: (open: boolean) => void
}

/**
 * Encapsulates multi-week cycle resizing, per-day shift assignments, and create/update
 * mutations for `WeeklyScheduleTemplateForm`.
 *
 * @param options - Template under edit (or `null`) and dialog close callback.
 * @returns Controlled form fields, cycle/day update callbacks, pending flag, and submit handler.
 */
export function useWeeklyScheduleTemplateForm({
  editing,
  onOpenChange,
}: IUseWeeklyScheduleTemplateFormOptions) {
  const { t } = useLocale()
  const createMutation = useCreateWeeklyScheduleTemplate()
  const updateMutation = useUpdateWeeklyScheduleTemplate()
  const [name, setName] = useState(() => editing?.name ?? "")
  const [description, setDescription] = useState(() => editing?.description ?? "")
  const [cycleWeeks, setCycleWeeks] = useState(() => editing?.cycleWeeks ?? 1)
  const [isActive, setIsActive] = useState(() => editing?.isActive ?? true)
  const [weeks, setWeeks] = useState<IWeeklyScheduleTemplateWeek[]>(
    () => editing?.weeks ?? buildEmptyTemplateWeeks(1),
  )

  const handleCycleWeeksChange = useCallback((value: number) => {
    const next = Math.min(MAX_CYCLE_WEEKS, Math.max(MIN_CYCLE_WEEKS, value))
    setCycleWeeks(next)
    setWeeks((current) => {
      if (current.length === next) return current
      if (current.length > next) return current.slice(0, next)
      const extra = buildEmptyTemplateWeeks(next - current.length).map((week, index) => ({
        ...week,
        weekIndex: current.length + index,
      }))
      return [...current, ...extra]
    })
  }, [])

  const updateDay = useCallback((weekIndex: number, dayOfWeek: number, shiftId: string | null) => {
    setWeeks((current) =>
      current.map((week) => {
        if (week.weekIndex !== weekIndex) return week
        return {
          ...week,
          days: week.days.map((day) => (day.dayOfWeek === dayOfWeek ? { ...day, shiftId } : day)),
        }
      }),
    )
  }, [])

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault()
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        cycleWeeks,
        isActive,
        weeks,
      }

      if (editing) {
        updateMutation.mutate(
          { id: editing.id, ...payload },
          {
            onSuccess: () => {
              toast.success(
                t("attendance:holidaysShifts.weeklySchedules.templateDialog.updateSuccess"),
              )
              onOpenChange(false)
            },
          },
        )
        return
      }

      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success(t("attendance:holidaysShifts.weeklySchedules.templateDialog.createSuccess"))
          onOpenChange(false)
        },
      })
    },
    [
      createMutation,
      cycleWeeks,
      description,
      editing,
      isActive,
      name,
      onOpenChange,
      t,
      updateMutation,
      weeks,
    ],
  )

  const isPending = createMutation.isPending || updateMutation.isPending

  return {
    name,
    setName,
    description,
    setDescription,
    cycleWeeks,
    isActive,
    setIsActive,
    weeks,
    isPending,
    handleCycleWeeksChange,
    updateDay,
    handleSubmit,
  }
}
