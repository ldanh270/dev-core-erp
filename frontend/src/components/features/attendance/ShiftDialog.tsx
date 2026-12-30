import { FormActionFooter } from "@/components/common/FormActionFooter"
import { ShiftBasicInfoSection } from "@/components/features/attendance/shift-dialog/ShiftBasicInfoSection"
import { ShiftGpsSection } from "@/components/features/attendance/shift-dialog/ShiftGpsSection"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Form } from "@/components/ui/form-ui"
import { Separator } from "@/components/ui/separator"
import { useShiftForm } from "@/hooks/attendance/use-shift-form"
import { useLocale } from "@/hooks/use-locale"
import type { IWorkingShift } from "@/types/attendance.types"

export interface IShiftDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData?: IWorkingShift | null
}

/**
 * Modal dialog presenter for creating and editing company working shift definitions.
 * Coordinates basic timing inputs, break schedules, and interactive GPS geofencing configuration.
 */
export function ShiftDialog({ open, onOpenChange, initialData }: IShiftDialogProps) {
  const { t } = useLocale()
  const {
    form,
    isPending,
    gpsLat,
    gpsLng,
    gpsRadiusMeters,
    requireGps,
    handleMapLocationChange,
    onSubmit,
  } = useShiftForm({ open, onOpenChange, initialData })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100vh-2rem)] max-w-2xl overflow-y-auto bg-popover rounded-4xl">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {initialData
              ? t("attendance:holidaysShifts.shifts.dialog.editTitle")
              : t("attendance:holidaysShifts.shifts.dialog.createTitle")}
          </DialogTitle>
          <DialogDescription>
            {initialData
              ? t("attendance:holidaysShifts.shifts.dialog.editDescription")
              : t("attendance:holidaysShifts.shifts.dialog.createDescription")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-2">
            <ShiftBasicInfoSection form={form} />
            <Separator />
            <ShiftGpsSection
              form={form}
              gpsLat={gpsLat}
              gpsLng={gpsLng}
              gpsRadiusMeters={gpsRadiusMeters}
              requireGps={requireGps}
              onMapLocationChange={handleMapLocationChange}
            />
            <FormActionFooter
              onCancel={() => {
                onOpenChange(false)
              }}
              submitLabel={
                initialData
                  ? t("attendance:holidaysShifts.shifts.dialog.saveChanges")
                  : t("attendance:holidaysShifts.shifts.dialog.createSubmit")
              }
              isPending={isPending}
            />
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default ShiftDialog
