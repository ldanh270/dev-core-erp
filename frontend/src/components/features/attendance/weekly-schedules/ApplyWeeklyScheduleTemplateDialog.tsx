import { DatePicker } from "@/components/common"
import { WeeklyScheduleEmployeePicker } from "@/components/features/attendance/weekly-schedules/WeeklyScheduleEmployeePicker"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useApplyWeeklyScheduleTemplateDialog } from "@/hooks/attendance/use-apply-weekly-schedule-template-dialog"
import { useLocale } from "@/hooks/use-locale"
import type { IWeeklyScheduleTemplate } from "@/types/attendance.types"

import { CalendarCheck } from "lucide-react"

/** Props for the modal applying a weekly schedule template to selected employees. */
export interface IApplyWeeklyScheduleTemplateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  template: IWeeklyScheduleTemplate | null
}

/**
 * Renders the dialog for configuring effective dates, shift generation toggle, and
 * target employees when applying a weekly schedule template.
 * Presentation only; state and mutation logic live in `useApplyWeeklyScheduleTemplateDialog`.
 *
 * @param props - Dialog open state, visibility callback, and target template (`IApplyWeeklyScheduleTemplateDialogProps`).
 */
export function ApplyWeeklyScheduleTemplateDialog({
  open,
  onOpenChange,
  template,
}: IApplyWeeklyScheduleTemplateDialogProps) {
  const { t } = useLocale()
  const {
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
    isPending,
    canSubmit,
    toggleOne,
    toggleVisible,
    handleSubmit,
  } = useApplyWeeklyScheduleTemplateDialog({ template, onOpenChange })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <CalendarCheck className="size-4 text-primary" />
            {t("attendance:holidaysShifts.weeklySchedules.applyDialog.title")}
          </DialogTitle>
          <DialogDescription>
            {t("attendance:holidaysShifts.weeklySchedules.applyDialog.description", {
              name:
                template?.name ??
                t("attendance:holidaysShifts.weeklySchedules.applyDialog.defaultTemplateName"),
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="template-valid-from">
                {t("attendance:holidaysShifts.weeklySchedules.applyDialog.validFromLabel")}
              </Label>
              <DatePicker
                id="template-valid-from"
                value={validFrom || null}
                onChange={(val) => {
                  setValidFrom(val || "")
                }}
                placeholder={t(
                  "attendance:holidaysShifts.weeklySchedules.applyDialog.validFromPlaceholder",
                )}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="template-valid-to">
                {t("attendance:holidaysShifts.weeklySchedules.applyDialog.validToLabel")}
              </Label>
              <DatePicker
                id="template-valid-to"
                value={validTo || null}
                minDate={validFrom}
                onChange={(val) => {
                  setValidTo(val || "")
                }}
                placeholder={t(
                  "attendance:holidaysShifts.weeklySchedules.applyDialog.validToPlaceholder",
                )}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border p-4">
            <div>
              <Label>
                {t("attendance:holidaysShifts.weeklySchedules.applyDialog.generateShiftsLabel")}
              </Label>
              <p className="text-xs text-muted-foreground">
                {t(
                  "attendance:holidaysShifts.weeklySchedules.applyDialog.generateShiftsDescription",
                )}
              </p>
            </div>
            <Switch checked={generateShifts} onCheckedChange={setGenerateShifts} />
          </div>

          <WeeklyScheduleEmployeePicker
            search={search}
            onSearchChange={setSearch}
            employees={employees}
            isLoading={isLoading}
            selectedIds={selectedIds}
            allVisibleSelected={allVisibleSelected}
            onToggleVisible={toggleVisible}
            onToggleOne={toggleOne}
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => {
              onOpenChange(false)
            }}
          >
            {t("actions.cancel")}
          </Button>
          <Button className="rounded-full" onClick={handleSubmit} disabled={!canSubmit}>
            {isPending
              ? t("attendance:holidaysShifts.weeklySchedules.applyDialog.applying")
              : t("actions.apply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
