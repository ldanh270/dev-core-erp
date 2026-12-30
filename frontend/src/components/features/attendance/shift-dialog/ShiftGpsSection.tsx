import { GpsMapPicker } from "@/components/features/attendance/GpsMapPicker"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form-ui"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { ATTENDANCE_GPS_RULES } from "@/config/rules/attendance.config"
import { useLocale } from "@/hooks/use-locale"
import type { ShiftFormValues } from "@/schemas/attendance.schema"

import { MapPin } from "lucide-react"
import type { UseFormReturn } from "react-hook-form"

const { MIN_GEOFENCE_RADIUS_METERS } = ATTENDANCE_GPS_RULES

/** Props contract for `ShiftGpsSection`. */
export interface IShiftGpsSectionProps {
  form: UseFormReturn<ShiftFormValues>
  gpsLat?: number
  gpsLng?: number
  gpsRadiusMeters?: number
  requireGps: boolean
  onMapLocationChange: (location: { lat: number; lng: number }) => void
}

/**
 * Form section configuring IANA timezone, GPS enforcement toggle, geofence coordinates,
 * interactive map picker, and allowed radius inside `ShiftDialog`.
 */
export function ShiftGpsSection({
  form,
  gpsLat,
  gpsLng,
  gpsRadiusMeters,
  requireGps,
  onMapLocationChange,
}: IShiftGpsSectionProps) {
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
