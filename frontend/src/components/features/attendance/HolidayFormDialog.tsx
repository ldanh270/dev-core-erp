import { DatePicker } from "@/components/common"
import { HolidayEmployeePicker } from "@/components/features/attendance/HolidayEmployeePicker"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ATTENDANCE_EMPLOYEE_PICKER_LIMIT,
  HOLIDAY_SCOPE,
  HOLIDAY_SCOPE_VALUES,
  HOLIDAY_TYPE,
  HOLIDAY_TYPES,
  type IHolidayScope,
  type IHolidayType,
} from "@/config/entities/attendance.config"
import { EMPLOYEE_STATUS } from "@/config/entities/employee.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useLocale } from "@/hooks/use-locale"
import { usePositions } from "@/hooks/use-position-query"
import { toast } from "@/lib/toast"
import type { IHoliday, IHolidayPayload } from "@/types/attendance.types"
import type { IEmployee } from "@/types/employee.types"

import { type Dispatch, type FormEvent, type SetStateAction, useState } from "react"

import { Loader2 } from "lucide-react"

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

function toDateInputValue(date: string) {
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

function HolidayScopeFields({
  form,
  setForm,
  positions,
  employees,
  employeeSearch,
  setEmployeeSearch,
}: {
  form: IHolidayFormState
  setForm: Dispatch<SetStateAction<IHolidayFormState>>
  positions: Array<{ id: string; name: string }>
  employees: IEmployee[]
  employeeSearch: string
  setEmployeeSearch: (v: string) => void
}) {
  const { t } = useLocale()

  const getScopeLabel = (scope: IHolidayScope): string => {
    switch (scope) {
      case HOLIDAY_SCOPE.ALL:
        return t("attendance:holidaysShifts.holidays.scope.all")
      case HOLIDAY_SCOPE.POSITION:
        return t("attendance:holidaysShifts.holidays.scope.position")
      case HOLIDAY_SCOPE.EMPLOYEES:
        return t("attendance:holidaysShifts.holidays.scope.employees")
    }
  }

  return (
    <>
      <div className="space-y-2">
        <Label>{t("attendance:holidaysShifts.holidays.formDialog.scopeLabel")}</Label>
        <Select
          value={form.scope}
          onValueChange={(value) => {
            setForm((c) => ({ ...c, scope: value as IHolidayScope }))
          }}
        >
          <SelectTrigger className="h-12 w-full rounded-full bg-transparent px-6">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {HOLIDAY_SCOPE_VALUES.map((scope) => (
              <SelectItem key={scope} value={scope}>
                {getScopeLabel(scope)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {form.scope === HOLIDAY_SCOPE.POSITION && (
        <div className="space-y-2">
          <Label>{t("attendance:holidaysShifts.holidays.formDialog.positionLabel")}</Label>
          <Select
            value={form.positionId || undefined}
            onValueChange={(value) => {
              setForm((c) => ({ ...c, positionId: value }))
            }}
          >
            <SelectTrigger className="h-12 w-full rounded-full bg-transparent px-6">
              <SelectValue
                placeholder={t("attendance:holidaysShifts.holidays.formDialog.positionPlaceholder")}
              />
            </SelectTrigger>
            <SelectContent>
              {positions.map((pos) => (
                <SelectItem key={pos.id} value={pos.id}>
                  {pos.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {form.scope === HOLIDAY_SCOPE.EMPLOYEES && (
        <HolidayEmployeePicker
          employees={employees}
          selectedIds={form.employeeIds}
          search={employeeSearch}
          onSearchChange={setEmployeeSearch}
          onToggle={(id) => {
            setForm((c) => ({
              ...c,
              employeeIds: c.employeeIds.includes(id)
                ? c.employeeIds.filter((x) => x !== id)
                : [...c.employeeIds, id],
            }))
          }}
        />
      )}
    </>
  )
}

export interface IHolidayFormDialogProps {
  open: boolean
  editingHoliday: IHoliday | null
  isSaving: boolean
  onOpenChange: (open: boolean) => void
  onSubmitCreate: (payload: IHolidayPayload) => void
  onSubmitUpdate: (id: string, payload: Pick<IHolidayPayload, "name" | "date" | "type">) => void
}

/**
 * Create/edit dialog for holiday calendar — supports date range + scope.
 */
export function HolidayFormDialog({
  open,
  editingHoliday,
  isSaving,
  onOpenChange,
  onSubmitCreate,
  onSubmitUpdate,
}: IHolidayFormDialogProps) {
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

  const getHolidayTypeText = (type: IHolidayType): string => {
    switch (type) {
      case HOLIDAY_TYPE.NATIONAL:
        return t("attendance:holidaysShifts.holidays.type.national")
      case HOLIDAY_TYPE.COMPANY:
        return t("attendance:holidaysShifts.holidays.type.company")
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!form.name.trim() || !form.startDate || !form.endDate) {
      toast.error(t("attendance:holidaysShifts.holidays.formDialog.validation.missingNameOrDates"))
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
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto rounded-xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit
              ? t("attendance:holidaysShifts.holidays.formDialog.editTitle")
              : t("attendance:holidaysShifts.holidays.formDialog.createTitle")}
          </DialogTitle>
          <DialogDescription>
            {t("attendance:holidaysShifts.holidays.formDialog.description")}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="holiday-name">
              {t("attendance:holidaysShifts.holidays.formDialog.nameLabel")}
            </Label>
            <Input
              id="holiday-name"
              value={form.name}
              onChange={(e) => {
                setForm((c) => ({ ...c, name: e.target.value }))
              }}
              placeholder={t("attendance:holidaysShifts.holidays.formDialog.namePlaceholder")}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="holiday-start">
                {t("attendance:holidaysShifts.holidays.formDialog.startDateLabel")}
              </Label>
              <DatePicker
                id="holiday-start"
                value={form.startDate || null}
                disabled={isEdit}
                onChange={(val) => {
                  setForm((c) => ({ ...c, startDate: val || "" }))
                }}
                placeholder={t(
                  "attendance:holidaysShifts.holidays.formDialog.startDatePlaceholder",
                )}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="holiday-end">
                {t("attendance:holidaysShifts.holidays.formDialog.endDateLabel")}
              </Label>
              <DatePicker
                id="holiday-end"
                value={form.endDate || null}
                disabled={isEdit}
                minDate={form.startDate}
                onChange={(val) => {
                  setForm((c) => ({ ...c, endDate: val || "" }))
                }}
                placeholder={t("attendance:holidaysShifts.holidays.formDialog.endDatePlaceholder")}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t("attendance:holidaysShifts.holidays.formDialog.typeLabel")}</Label>
            <Select
              value={form.type}
              onValueChange={(value) => {
                setForm((c) => ({ ...c, type: value as IHolidayType }))
              }}
            >
              <SelectTrigger className="h-12 w-full rounded-full bg-transparent px-6">
                <SelectValue
                  placeholder={t("attendance:holidaysShifts.holidays.formDialog.typePlaceholder")}
                />
              </SelectTrigger>
              <SelectContent>
                {HOLIDAY_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {getHolidayTypeText(type)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {!isEdit && (
            <HolidayScopeFields
              form={form}
              setForm={setForm}
              positions={positions}
              employees={employees}
              employeeSearch={employeeSearch}
              setEmployeeSearch={setEmployeeSearch}
            />
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false)
              }}
            >
              {t("actions.cancel")}
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? <Loader2 className="size-4  animate-spin" /> : null}
              {t("actions.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
