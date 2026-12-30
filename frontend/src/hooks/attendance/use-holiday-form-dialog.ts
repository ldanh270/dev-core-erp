import {
  ATTENDANCE_EMPLOYEE_PICKER_LIMIT,
  HOLIDAY_SCOPE,
  HOLIDAY_TYPE,
  type IHolidayScope,
  type IHolidayType,
} from "@/config/entities/attendance.config"
import { EMPLOYEE_STATUS } from "@/config/entities/employee.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useLocale } from "@/hooks/use-locale"
import { usePositions } from "@/hooks/use-position-query"
import { toast } from "@/lib/toast"
import type { IHoliday, IHolidayPayload } from "@/types/attendance.types"

import { type FormEvent, useCallback, useState } from "react"

/** Controlled form state for creating or editing a holiday calendar entry. */
export interface IHolidayFormState {
  name: string
  startDate: string
  endDate: string
  type: IHolidayType
  scope: IHolidayScope
  positionId: string
  employeeIds: string[]
}

const DEFAULT_FORM: IHolidayFormState = {
  name: "",
  startDate: "",
  endDate: "",
  type: HOLIDAY_TYPE.NATIONAL,
  scope: HOLIDAY_SCOPE.ALL,
  positionId: "",
  employeeIds: [],
}

function toDateInputValue(date: string): string {
  return new Date(date).toISOString().slice(0, 10)
}

function createInitialForm(editingHoliday: IHoliday | null): IHolidayFormState {
  if (!editingHoliday) return DEFAULT_FORM
  const day = toDateInputValue(editingHoliday.date)
  return {
    name: editingHoliday.name,
    startDate: day,
    endDate: day,
    type: editingHoliday.type,
    scope: (editingHoliday.scope as IHolidayScope) || HOLIDAY_SCOPE.ALL,
    positionId: editingHoliday.positionId || "",
    employeeIds: editingHoliday.assignees?.map((assignee) => assignee.employeeId) || [],
  }
}

/** Resolves the localized label for a holiday classification type. */
export function getHolidayTypeLabel(
  type: IHolidayType,
  t: ReturnType<typeof useLocale>["t"],
): string {
  switch (type) {
    case HOLIDAY_TYPE.NATIONAL:
      return t("attendance:holidaysShifts.holidays.type.national")
    case HOLIDAY_TYPE.COMPANY:
      return t("attendance:holidaysShifts.holidays.type.company")
  }
}

/** Resolves the localized label for a holiday applicability scope. */
export function getHolidayScopeLabel(
  scope: IHolidayScope,
  t: ReturnType<typeof useLocale>["t"],
): string {
  switch (scope) {
    case HOLIDAY_SCOPE.ALL:
      return t("attendance:holidaysShifts.holidays.scope.all")
    case HOLIDAY_SCOPE.POSITION:
      return t("attendance:holidaysShifts.holidays.scope.position")
    case HOLIDAY_SCOPE.EMPLOYEES:
      return t("attendance:holidaysShifts.holidays.scope.employees")
  }
}

/** Options connecting `useHolidayFormDialog` to create/update submission handlers. */
export interface IUseHolidayFormDialogOptions {
  editingHoliday: IHoliday | null
  onSubmitCreate: (payload: IHolidayPayload) => void
  onSubmitUpdate: (id: string, payload: Pick<IHolidayPayload, "name" | "date" | "type">) => void
}

/**
 * Manages holiday form fields, scoped position/employee reference queries, date-range
 * validation, and payload dispatch for `HolidayFormDialog`.
 *
 * @param options - Optional existing holiday record and create/update callbacks.
 * @returns Controlled form state, reference lists, field updaters, and `handleSubmit`.
 */
export function useHolidayFormDialog({
  editingHoliday,
  onSubmitCreate,
  onSubmitUpdate,
}: IUseHolidayFormDialogOptions) {
  const { t } = useLocale()
  const [form, setForm] = useState<IHolidayFormState>(() => createInitialForm(editingHoliday))
  const [employeeSearch, setEmployeeSearch] = useState("")

  const { data: positions = [] } = usePositions()
  const { data: employeeData } = useEmployees({
    limit: ATTENDANCE_EMPLOYEE_PICKER_LIMIT,
    status: EMPLOYEE_STATUS.ACTIVE,
  })
  const employees = employeeData?.data ?? []
  const isEdit = Boolean(editingHoliday)

  const handleToggleEmployee = useCallback((id: string) => {
    setForm((current) => ({
      ...current,
      employeeIds: current.employeeIds.includes(id)
        ? current.employeeIds.filter((item) => item !== id)
        : [...current.employeeIds, id],
    }))
  }, [])

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (!form.name.trim() || !form.startDate || !form.endDate) {
        toast.error(
          t("attendance:holidaysShifts.holidays.formDialog.validation.missingNameOrDates"),
        )
        return
      }
      if (form.endDate < form.startDate) {
        toast.error(t("attendance:holidaysShifts.holidays.formDialog.validation.endBeforeStart"))
        return
      }
      if (form.scope === HOLIDAY_SCOPE.POSITION && !form.positionId) {
        toast.error(t("attendance:holidaysShifts.holidays.formDialog.validation.missingPosition"))
        return
      }
      if (form.scope === HOLIDAY_SCOPE.EMPLOYEES && form.employeeIds.length === 0) {
        toast.error(t("attendance:holidaysShifts.holidays.formDialog.validation.missingEmployees"))
        return
      }

      if (editingHoliday) {
        onSubmitUpdate(editingHoliday.id, {
          name: form.name.trim(),
          date: form.startDate,
          type: form.type,
        })
        return
      }

      onSubmitCreate({
        name: form.name.trim(),
        startDate: form.startDate,
        endDate: form.endDate,
        type: form.type,
        scope: form.scope,
        ...(form.scope === HOLIDAY_SCOPE.POSITION ? { positionId: form.positionId } : {}),
        ...(form.scope === HOLIDAY_SCOPE.EMPLOYEES ? { employeeIds: form.employeeIds } : {}),
      })
    },
    [editingHoliday, form, onSubmitCreate, onSubmitUpdate, t],
  )

  return {
    form,
    setForm,
    employeeSearch,
    setEmployeeSearch,
    positions,
    employees,
    isEdit,
    handleToggleEmployee,
    handleSubmit,
  }
}
