import { WeeklyScheduleTemplateForm } from "@/components/features/attendance/weekly-schedules/WeeklyScheduleTemplateForm"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useWeeklyScheduleTemplateDialog } from "@/hooks/attendance/use-weekly-schedule-template-dialog"
import { useLocale } from "@/hooks/use-locale"
import type { IWeeklyScheduleTemplate } from "@/types/attendance.types"

/** Props for the create/edit weekly schedule template modal dialog. */
export interface IWeeklyScheduleTemplateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editing: IWeeklyScheduleTemplate | null
}

/**
 * Renders the modal shell for creating or editing a rotating weekly schedule template,
 * remounting `WeeklyScheduleTemplateForm` whenever the edited template changes.
 * Presentation only; shift loading lives in `useWeeklyScheduleTemplateDialog`.
 *
 * @param props - Dialog open flag, close handler, and optional template being edited (`IWeeklyScheduleTemplateDialogProps`).
 */
export function WeeklyScheduleTemplateDialog({
  open,
  onOpenChange,
  editing,
}: IWeeklyScheduleTemplateDialogProps) {
  const { t } = useLocale()
  const { activeShifts, formKey } = useWeeklyScheduleTemplateDialog(editing)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {editing
              ? t("attendance:holidaysShifts.weeklySchedules.templateDialog.editTitle")
              : t("attendance:holidaysShifts.weeklySchedules.templateDialog.createTitle")}
          </DialogTitle>
          <DialogDescription>
            {t("attendance:holidaysShifts.weeklySchedules.templateDialog.description")}
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <WeeklyScheduleTemplateForm
            key={formKey}
            editing={editing}
            activeShifts={activeShifts}
            onOpenChange={onOpenChange}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
