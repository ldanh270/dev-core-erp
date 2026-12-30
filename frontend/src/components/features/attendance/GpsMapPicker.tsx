import { useGpsMapPicker } from "@/hooks/attendance/use-gps-map-picker"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import "leaflet/dist/leaflet.css"
import { LocateFixed, MapPin } from "lucide-react"

/** Props for the interactive Leaflet GPS geofence coordinate picker. */
export interface IGpsMapPickerProps {
  lat?: number
  lng?: number
  radiusMeters?: number
  onChange: (location: { lat: number; lng: number }) => void
  className?: string
}

/**
 * Renders the interactive map canvas and current-location trigger for selecting
 * shift geofence coordinates. Presentation only; map lifecycle lives in `useGpsMapPicker`.
 *
 * @param props - Coordinate values, optional geofence radius, and selection handler (`IGpsMapPickerProps`).
 */
export function GpsMapPicker({ lat, lng, radiusMeters, onChange, className }: IGpsMapPickerProps) {
  const { t } = useLocale()
  const { mapElementRef, isLocating, canUseGeolocation, useCurrentLocation } = useGpsMapPicker({
    lat,
    lng,
    radiusMeters,
    onChange,
  })

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <MapPin className="size-3.5 text-primary" />
          {t("attendance:holidaysShifts.shifts.gpsPicker.hint")}
        </p>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
          onClick={useCurrentLocation}
          disabled={isLocating || !canUseGeolocation}
        >
          <LocateFixed className="size-3.5 text-primary" />
          {isLocating
            ? t("attendance:holidaysShifts.shifts.gpsPicker.locating")
            : t("attendance:holidaysShifts.shifts.gpsPicker.currentLocation")}
        </button>
      </div>
      <div className="gps-map-picker overflow-hidden rounded-xl border border-border bg-muted/30">
        <div ref={mapElementRef} className="h-64 w-full" />
      </div>
    </div>
  )
}
