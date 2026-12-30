import { WORK_SCHEDULE_TYPE } from "@/config/entities/employee.config"
import { useApplyWeeklyScheduleTemplate } from "@/hooks/attendance/use-weekly-schedule-templates"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { IWeeklyScheduleTemplate } from "@/types/attendance.types"

import { useCallback, useMemo, useState } from "react"

function getTodayDateInputValue(): string {
  return new Date().toISOString().slice(0, 10)
}

/** Options required to manage applying a weekly schedule template to active full-time employees. */
export interface IUseApplyWeeklyScheduleTemplateDialogOptions {
  template: IWeeklyScheduleTemplate | null
  onOpenChange: (open: boolean) => void
}

/**
 * Encapsulates active full-time employee fetching, keyword search filtering, bulk/individual
 * selection, validity date range state, and template application submission for
 * `ApplyWeeklyScheduleTemplateDialog`.
 *
 * @param options - Target template and dialog visibility callback.
 * @returns Controlled form fields, filtered employees, selection handlers, and submit handler.
 */
export function useApplyWeeklyScheduleTemplateDialog({
  template,
  onOpenChange,
}: IUseApplyWeeklyScheduleTemplateDialogOptions) {
  const { t } = useLocale()
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [search, setSearch] = useState("")
  const [validFrom, setValidFrom] = useState(getTodayDateInputValue)
  const [validTo, setValidTo] = useState("")
  const [generateShifts, setGenerateShifts] = useState(true)
  const applyMutation = useApplyWeeklyScheduleTemplate()

  const { data, isLoading } = useEmployees({
    limit: 100,
    status: "ACTIVE",
    workSchedule: WORK_SCHEDULE_TYPE.FULL_TIME,
  })

  const employees = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    const rows = data?.data ?? []
    if (!keyword) return rows
    return rows.filter((employee) =>
      [employee.fullName, employee.email, employee.position ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    )
  }, [data?.data, search])

  const visibleIds = useMemo(() => employees.map((employee) => employee.id), [employees])
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id))

  const toggleOne = useCallback((id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }, [])

  const toggleVisible = useCallback(() => {
    setSelectedIds((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : Array.from(new Set([...current, ...visibleIds])),
    )
  }, [allVisibleSelected, visibleIds])

  const handleSubmit = useCallback(() => {
    if (!template) return
    const selectedCount = selectedIds.length
    applyMutation.mutate(
      {
        templateId: template.id,
        employeeIds: selectedIds,
        validFrom,
        validTo: validTo || null,
        generateShifts,
      },
      {
        onSuccess: () => {
          toast.success(
            t(
              selectedCount === 1
                ? "attendance:holidaysShifts.weeklySchedules.applyDialog.applySuccessOne"
                : "attendance:holidaysShifts.weeklySchedules.applyDialog.applySuccessOther",
              { count: selectedCount },
            ),
          )
          onOpenChange(false)
          setSelectedIds([])
        },
      },
    )
  }, [applyMutation, generateShifts, onOpenChange, selectedIds, t, template, validFrom, validTo])

  const canSubmit =
    Boolean(template) && Boolean(validFrom) && selectedIds.length > 0 && !applyMutation.isPending

  return {
    selectedIds,
    search,
    setSearch,
    validFrom,
    setValidFrom,
    validTo,
    setValidTo,
    generateShifts,
    setGenerateShifts,
    employees,
    isLoading,
    allVisibleSelected,
    isPending: applyMutation.isPending,
    canSubmit,
    toggleOne,
    toggleVisible,
    handleSubmit,
  }
}
