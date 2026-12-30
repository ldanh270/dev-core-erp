import { DatePicker } from "@/components/common"
import { HolidayScopeFields } from "@/components/features/attendance/HolidayScopeFields"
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
import { HOLIDAY_TYPES, type IHolidayType } from "@/config/entities/attendance.config"
import {
  type IHolidayFormState,
  getHolidayTypeLabel,
  useHolidayFormDialog,
} from "@/hooks/attendance/use-holiday-form-dialog"
import { useLocale } from "@/hooks/use-locale"
import type { IHoliday, IHolidayPayload } from "@/types/attendance.types"

import { Loader2 } from "lucide-react"

export type { IHolidayFormState }

/** Props for the create/edit holiday calendar modal dialog. */
export interface IHolidayFormDialogProps {
  open: boolean
  editingHoliday: IHoliday | null
  isSaving: boolean
  onOpenChange: (open: boolean) => void
  onSubmitCreate: (payload: IHolidayPayload) => void
  onSubmitUpdate: (id: string, payload: Pick<IHolidayPayload, "name" | "date" | "type">) => void
}

/**
 * Renders the modal dialog for creating a date-range holiday (with optional position
 * or employee scoping) or updating an existing holiday's metadata.
 * Presentation only; form state, queries, and validation live in `useHolidayFormDialog`.
 *
 * @param props - Visibility state, optional editing record, saving flag, and submit callbacks (`IHolidayFormDialogProps`).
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
  const {
    form,
    setForm,
    employeeSearch,
    setEmployeeSearch,
    positions,
    employees,
    isEdit,
    handleToggleEmployee,
    handleSubmit,
  } = useHolidayFormDialog({
    editingHoliday,
    onSubmitCreate,
    onSubmitUpdate,
  })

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
              onChange={(event) => {
                setForm((current) => ({ ...current, name: event.target.value }))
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
                  setForm((current) => ({ ...current, startDate: val || "" }))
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
                  setForm((current) => ({ ...current, endDate: val || "" }))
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
                setForm((current) => ({ ...current, type: value as IHolidayType }))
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
                    {getHolidayTypeLabel(type, t)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {!isEdit && (
            <HolidayScopeFields
              form={form}
              positions={positions}
              employees={employees}
              employeeSearch={employeeSearch}
              onScopeChange={(scope) => {
                setForm((current) => ({ ...current, scope }))
              }}
              onPositionChange={(positionId) => {
                setForm((current) => ({ ...current, positionId }))
              }}
              onEmployeeSearchChange={setEmployeeSearch}
              onToggleEmployee={handleToggleEmployee}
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
              {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
              {t("actions.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
