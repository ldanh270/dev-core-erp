import { TimePicker } from "@/components/common"
import { FormActionFooter } from "@/components/common/FormActionFooter"
import { GpsMapPicker } from "@/components/features/attendance/GpsMapPicker"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form-ui"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import {
  ATTENDANCE_GPS_RULES,
  WORKING_SHIFT_FORM_RULES,
} from "@/config/rules/attendance.config"
import { useShiftForm } from "@/hooks/attendance/use-shift-form"
import { useLocale } from "@/hooks/use-locale"
import type { ShiftFormValues } from "@/schemas/attendance.schema"
import type { IWorkingShift } from "@/types/attendance.types"

import { Clock, Info, MapPin } from "lucide-react"
import type { UseFormReturn } from "react-hook-form"

const { MIN_GEOFENCE_RADIUS_METERS } = ATTENDANCE_GPS_RULES
const { MAX_WORK_DAY_VALUE, MIN_WORK_DAY_VALUE, WORK_DAY_VALUE_STEP } = WORKING_SHIFT_FORM_RULES

function ShiftBasicInfoSection({ form }: { form: UseFormReturn<ShiftFormValues> }) {
  const { t } = useLocale()

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-primary font-semibold text-sm uppercase tracking-wider">
        <Info size={16} />
        <span>{t("attendance:holidaysShifts.shifts.dialog.basicInfoTitle")}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="breakStartTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("attendance:holidaysShifts.shifts.dialog.breakStartLabel")}</FormLabel>
              <FormControl>
                <TimePicker
                  value={field.value}
                  onChange={field.onChange}
                  className="h-11"
                  placeholder="--:--"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="breakEndTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("attendance:holidaysShifts.shifts.dialog.breakEndLabel")}</FormLabel>
              <FormControl>
                <TimePicker
                  value={field.value}
                  onChange={field.onChange}
                  className="h-11"
                  placeholder="--:--"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              {t("attendance:holidaysShifts.shifts.dialog.nameLabel")}{" "}
              <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                placeholder={t("attendance:holidaysShifts.shifts.dialog.namePlaceholder")}
                className="h-11 rounded-full"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="startTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2">
                <Clock size={14} className="text-muted-foreground" />
                {t("attendance:holidaysShifts.shifts.dialog.startTimeLabel")}{" "}
                <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <TimePicker
                  value={field.value}
                  onChange={field.onChange}
                  className="h-11"
                  placeholder="--:--"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="endTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2">
                <Clock size={14} className="text-muted-foreground" />
                {t("attendance:holidaysShifts.shifts.dialog.endTimeLabel")}{" "}
                <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <TimePicker
                  value={field.value}
                  onChange={field.onChange}
                  className="h-11"
                  placeholder="--:--"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="workDayValue"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("leave:shiftWorkDayValue.label")}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step={WORK_DAY_VALUE_STEP}
                  min={MIN_WORK_DAY_VALUE}
                  max={MAX_WORK_DAY_VALUE}
                  className="h-11 rounded-full"
                  placeholder="1.0"
                  {...field}
                />
              </FormControl>
              <p className="text-xs text-muted-foreground">{t("leave:shiftWorkDayValue.hint")}</p>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex items-center gap-3 bg-muted/30 p-3 rounded-2xl border border-border/50 h-11 sm:mt-6">
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
              <FormLabel className="mt-0! cursor-pointer">
                {t("attendance:holidaysShifts.shifts.dialog.activateLabel")}
              </FormLabel>
            </FormItem>
          )}
        />
      </div>
    </div>
  )
}

function ShiftGpsSection({
  form,
  gpsLat,
  gpsLng,
  gpsRadiusMeters,
  requireGps,
  onMapLocationChange,
}: {
  form: UseFormReturn<ShiftFormValues>
  gpsLat?: number
  gpsLng?: number
  gpsRadiusMeters?: number
  requireGps: boolean
  onMapLocationChange: (location: { lat: number; lng: number }) => void
}) {
  const { t } = useLocale()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-primary font-semibold text-sm uppercase tracking-wider">
          <MapPin size={16} />
          <span>{t("attendance:holidaysShifts.shifts.dialog.gpsSectionTitle")}</span>
        </div>
        <FormField
          control={form.control}
          name="requireGps"
          render={({ field }) => (
            <FormItem className="flex items-center gap-2 space-y-0">
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
              <FormLabel className="mt-0! cursor-pointer text-xs font-medium">
                Yêu cầu GPS
              </FormLabel>
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="timezone"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Múi giờ (IANA)</FormLabel>
            <FormControl>
              <Input
                placeholder="Tự gợi ý theo tọa độ GPS (vd: Asia/Ho_Chi_Minh)"
                className="h-11"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {requireGps && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="gpsLat"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("attendance:holidaysShifts.shifts.dialog.latitudeLabel")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="any"
                      placeholder="10.7769"
                      className="h-11"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        field.onChange(e.target.value === "" ? undefined : Number(e.target.value))
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gpsLng"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("attendance:holidaysShifts.shifts.dialog.longitudeLabel")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="any"
                      placeholder="106.7009"
                      className="h-11"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        field.onChange(e.target.value === "" ? undefined : Number(e.target.value))
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <GpsMapPicker
            lat={gpsLat}
            lng={gpsLng}
            radiusMeters={gpsRadiusMeters}
            onChange={onMapLocationChange}
          />

          <FormField
            control={form.control}
            name="gpsRadiusMeters"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("attendance:holidaysShifts.shifts.dialog.radiusLabel")}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={MIN_GEOFENCE_RADIUS_METERS}
                    placeholder={t("attendance:holidaysShifts.shifts.dialog.radiusPlaceholder")}
                    className="h-11"
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) => {
                      field.onChange(e.target.value === "" ? undefined : Number(e.target.value))
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
    </div>
  )
}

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
