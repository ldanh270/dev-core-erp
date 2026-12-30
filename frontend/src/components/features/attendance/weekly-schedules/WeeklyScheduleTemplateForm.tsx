import { TemplateWeekGrid } from "@/components/features/attendance/weekly-schedules/TemplateWeekGrid"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useWeeklyScheduleTemplateForm } from "@/hooks/attendance/use-weekly-schedule-template-dialog"
import { useLocale } from "@/hooks/use-locale"
import type { IWeeklyScheduleTemplate, IWorkingShift } from "@/types/attendance.types"

import { Loader2 } from "lucide-react"

/** Props for the inner form body of `WeeklyScheduleTemplateDialog`. */
export interface IWeeklyScheduleTemplateFormProps {
  editing: IWeeklyScheduleTemplate | null
  activeShifts: IWorkingShift[]
  onOpenChange: (open: boolean) => void
}

/**
 * Renders the multi-week template metadata inputs, per-week shift grids, and footer
 * actions. Presentation only; form state and mutations live in `useWeeklyScheduleTemplateForm`.
 *
 * @param props - Template under edit, available active shifts, and dialog close callback (`IWeeklyScheduleTemplateFormProps`).
 */
export function WeeklyScheduleTemplateForm({
  editing,
  activeShifts,
  onOpenChange,
}: IWeeklyScheduleTemplateFormProps) {
  const { t } = useLocale()
  const {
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
  } = useWeeklyScheduleTemplateForm({ editing, onOpenChange })

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="template-name">
            {t("attendance:holidaysShifts.weeklySchedules.templateDialog.nameLabel")}
          </Label>
          <Input
            id="template-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
            }}
            placeholder={t(
              "attendance:holidaysShifts.weeklySchedules.templateDialog.namePlaceholder",
            )}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cycle-weeks">
            {t("attendance:holidaysShifts.weeklySchedules.templateDialog.cycleWeeksLabel")}
          </Label>
          <Input
            id="cycle-weeks"
            type="number"
            min={1}
            max={12}
            value={cycleWeeks}
            onChange={(event) => {
              handleCycleWeeksChange(Number(event.target.value))
            }}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="template-description">
          {t("attendance:holidaysShifts.weeklySchedules.templateDialog.descriptionLabel")}
        </Label>
        <Textarea
          id="template-description"
          value={description}
          onChange={(event) => {
            setDescription(event.target.value)
          }}
          placeholder={t(
            "attendance:holidaysShifts.weeklySchedules.templateDialog.descriptionPlaceholder",
          )}
          rows={2}
        />
      </div>

      <div className="flex items-center gap-3">
        <Switch id="template-active" checked={isActive} onCheckedChange={setIsActive} />
        <Label htmlFor="template-active">
          {t("attendance:holidaysShifts.weeklySchedules.templateDialog.activeLabel")}
        </Label>
      </div>

      <div className="space-y-4">
        {weeks.map((week) => (
          <div key={week.weekIndex} className="rounded-xl border border-border p-4 space-y-3">
            <p className="text-sm font-semibold">
              {t("attendance:holidaysShifts.weeklySchedules.templateDialog.weekLabel", {
                week: week.weekIndex + 1,
              })}
            </p>
            <TemplateWeekGrid
              week={week}
              shifts={activeShifts}
              onDayChange={(dayOfWeek, shiftId) => {
                updateDay(week.weekIndex, dayOfWeek, shiftId)
              }}
            />
          </div>
        ))}
      </div>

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
        <Button type="submit" disabled={isPending || !name.trim()}>
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : editing ? (
            t("actions.save")
          ) : (
            t("attendance:holidaysShifts.weeklySchedules.templateDialog.createButton")
          )}
        </Button>
      </DialogFooter>
    </form>
  )
}
