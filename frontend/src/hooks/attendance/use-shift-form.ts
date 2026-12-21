import { MAP_INITIAL_CENTER } from "@/config/map.config"
import { ATTENDANCE_MESSAGES } from "@/config/messages/attendance.message"
import { ATTENDANCE_GPS_RULES, WORKING_SHIFT_FORM_RULES } from "@/config/rules/attendance.config"
import { useCreateShift, useUpdateShift } from "@/hooks/attendance/use-shifts"
import { toast } from "@/lib/toast"
import { minutesToTime } from "@/lib/utils"
import {
  type ShiftFormValues,
  buildGpsPayload,
  getShiftMutationError,
  shiftFormSchema,
} from "@/schemas/attendance.schema"
import type { IWorkingShift } from "@/types/attendance.types"

import { useCallback, useEffect } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

const {
  DEFAULT_BREAK_END_TIME,
  DEFAULT_BREAK_START_TIME,
  DEFAULT_END_TIME,
  DEFAULT_START_TIME,
} = WORKING_SHIFT_FORM_RULES
const { SHIFT_FORM } = ATTENDANCE_MESSAGES

interface IUseShiftFormOptions {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData?: IWorkingShift | null
}

/**
 * Manages working shift form validation, GPS coordinate bindings, and create/update mutations.
 * Encapsulates time conversion between minutes and HH:mm representation.
 */
export function useShiftForm({ open, onOpenChange, initialData }: IUseShiftFormOptions) {
  const form = useForm<ShiftFormValues>({
    resolver: zodResolver(shiftFormSchema),
    defaultValues: {
      name: "",
      startTime: DEFAULT_START_TIME,
      endTime: DEFAULT_END_TIME,
      breakStartTime: DEFAULT_BREAK_START_TIME,
      breakEndTime: DEFAULT_BREAK_END_TIME,
      workDayValue: "1",
      gpsLat: MAP_INITIAL_CENTER.lat,
      gpsLng: MAP_INITIAL_CENTER.lng,
      gpsRadiusMeters: ATTENDANCE_GPS_RULES.DEFAULT_RADIUS_METERS,
      requireGps: true,
      timezone: "",
      isActive: true,
    },
  })

  const createMutation = useCreateShift()
  const updateMutation = useUpdateShift()
  const isPending = createMutation.isPending || updateMutation.isPending
  const gpsLat = useWatch({ control: form.control, name: "gpsLat" })
  const gpsLng = useWatch({ control: form.control, name: "gpsLng" })
  const gpsRadiusMeters = useWatch({ control: form.control, name: "gpsRadiusMeters" })
  const requireGps = useWatch({ control: form.control, name: "requireGps" })

  const handleMapLocationChange = useCallback(
    (location: { lat: number; lng: number }) => {
      form.setValue("gpsLat", location.lat, { shouldDirty: true, shouldValidate: true })
      form.setValue("gpsLng", location.lng, { shouldDirty: true, shouldValidate: true })
    },
    [form],
  )

  useEffect(() => {
    if (!open) return
    if (initialData) {
      form.reset({
        name: initialData.name,
        startTime: minutesToTime(initialData.startTime),
        endTime: minutesToTime(initialData.endTime),
        breakStartTime:
          initialData.breakStartTime == null ? "" : minutesToTime(initialData.breakStartTime),
        breakEndTime:
          initialData.breakEndTime == null ? "" : minutesToTime(initialData.breakEndTime),
        workDayValue: String(initialData.workDayValue ?? 1),
        gpsLat: initialData.gpsLat ?? undefined,
        gpsLng: initialData.gpsLng ?? undefined,
        gpsRadiusMeters: initialData.gpsRadiusMeters ?? undefined,
        requireGps: initialData.requireGps ?? initialData.gpsLat != null,
        timezone: initialData.timezone ?? "",
        isActive: initialData.isActive,
      })
    } else {
      form.reset({
        name: "",
        startTime: DEFAULT_START_TIME,
        endTime: DEFAULT_END_TIME,
        breakStartTime: DEFAULT_BREAK_START_TIME,
        breakEndTime: DEFAULT_BREAK_END_TIME,
        workDayValue: "1",
        gpsLat: MAP_INITIAL_CENTER.lat,
        gpsLng: MAP_INITIAL_CENTER.lng,
        gpsRadiusMeters: ATTENDANCE_GPS_RULES.DEFAULT_RADIUS_METERS,
        requireGps: true,
        timezone: "",
        isActive: true,
      })
    }
  }, [open, initialData, form])

  const onSubmit = (values: ShiftFormValues) => {
    const hadGps = initialData?.gpsLat != null && initialData?.gpsLng != null
    const gps = buildGpsPayload(values, { isUpdate: Boolean(initialData), hadGps })

    const payload = {
      name: values.name,
      startTime: values.startTime,
      endTime: values.endTime,
      breakStartTime: values.breakStartTime || null,
      breakEndTime: values.breakEndTime || null,
      workDayValue:
        Number.parseFloat(values.workDayValue) > 0 ? Number.parseFloat(values.workDayValue) : 1,
      requireGps: values.requireGps,
      ...(values.timezone.trim() ? { timezone: values.timezone.trim() } : {}),
      isActive: values.isActive,
      ...(gps !== undefined ? { gps } : {}),
    }

    const mutationOptions = {
      onSuccess: () => {
        toast.success(initialData ? SHIFT_FORM.UPDATE_SUCCESS : SHIFT_FORM.CREATE_SUCCESS)
        onOpenChange(false)
      },
      onError: (error: unknown) => {
        toast.error(
          getShiftMutationError(
            error,
            initialData ? SHIFT_FORM.UPDATE_ERROR : SHIFT_FORM.CREATE_ERROR,
          ),
        )
      },
    }

    if (initialData) {
      updateMutation.mutate({ id: initialData.id, ...payload }, mutationOptions)
    } else {
      createMutation.mutate(payload, mutationOptions)
    }
  }

  return {
    form,
    isPending,
    gpsLat,
    gpsLng,
    gpsRadiusMeters,
    requireGps,
    handleMapLocationChange,
    onSubmit,
  }
}
