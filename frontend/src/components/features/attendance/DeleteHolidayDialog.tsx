import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useLocale } from "@/hooks/use-locale"
import type { IHoliday } from "@/types/attendance.types"

interface IDeleteHolidayDialogProps {
  holiday: IHoliday | null
  onClose: () => void
  onConfirm: () => void
}

/**
 * Confirmation dialog presenter for deleting configured holiday events.
 * Encapsulates destructive action alert dialog with standardized pill button styling.
 */
export function DeleteHolidayDialog({ holiday, onClose, onConfirm }: IDeleteHolidayDialogProps) {
  const { t } = useLocale()

  return (
    <AlertDialog
      open={Boolean(holiday)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <AlertDialogContent className="rounded-xl">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("attendance:holidaysShifts.holidays.deleteDialog.title")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("attendance:holidaysShifts.holidays.deleteDialog.description", {
              name: holiday?.name ?? "",
            })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-full cursor-pointer">
            {t("actions.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer"
            onClick={onConfirm}
          >
            {t("attendance:holidaysShifts.holidays.deleteDialog.confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
