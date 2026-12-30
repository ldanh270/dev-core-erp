import {
  APPLICATION_TYPES,
  type ILeaveSession,
  LEAVE_SESSION,
  REGIME_TYPE,
} from "@/config/entities/attendance.config"
import { APPLICATION_MESSAGES } from "@/config/messages/application.message"
import { clockStringToMinutes } from "@/hooks/application/application-form.types"
import { useSubmitApplication } from "@/hooks/application/use-submit-application"
import { toast } from "@/lib/toast"

import { useState } from "react"

const { VALIDATION } = APPLICATION_MESSAGES

/** Form state shape managed by `useSubmitApplicationForm` across all application types. */
export interface ISubmitApplicationFormState {
  startDate: string
  endDate: string
  reason: string
  note: string
  leaveRegimeType: "PAID" | "UNPAID"
  leaveSession: ILeaveSession
  leaveStartTime: string
  leaveEndTime: string
  employeeShiftId: string
  durationMinutes: number
  isLate: boolean
  swapWithEmployeeId: string
  swapWithShiftId: string
  location: string
}

interface IUseSubmitApplicationFormProps {
  selectedType: string
  onSuccess: () => void
  onClose: () => void
}

/** Encapsulates dynamic application form state, schema validation, attachment upload, and submission mutation. */
export function useSubmitApplicationForm({
  selectedType,
  onSuccess,
  onClose,
}: IUseSubmitApplicationFormProps) {
  const { isSubmitting, submitApplication } = useSubmitApplication()

  const [form, setForm] = useState<ISubmitApplicationFormState>({
    startDate: "",
    endDate: "",
    reason: "",
    note: "",
    leaveRegimeType: REGIME_TYPE.PAID,
    leaveSession: LEAVE_SESSION.FULL_DAY,
    leaveStartTime: "08:00",
    leaveEndTime: "12:00",
    employeeShiftId: "",
    durationMinutes: 30,
    isLate: true,
    swapWithEmployeeId: "",
    swapWithShiftId: "",
    location: "",
  })

  const setFormField = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((prev) => {
      const next = { ...prev, [k]: v }
      if (
        (k === "startDate" || k === "endDate") &&
        next.startDate &&
        next.endDate &&
        next.endDate !== next.startDate &&
        next.leaveSession !== LEAVE_SESSION.FULL_DAY
      ) {
        next.leaveSession = LEAVE_SESSION.FULL_DAY
      }
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.startDate) {
      toast.error(VALIDATION.START_DATE_REQUIRED)
      return
    }

    let detail: Record<string, unknown> = {}

    switch (selectedType) {
      case APPLICATION_TYPES.LEAVE.LABEL: {
        const isSingleDay = !form.endDate || form.endDate === form.startDate
        const effectiveSession = isSingleDay ? form.leaveSession : LEAVE_SESSION.FULL_DAY
        detail = {
          regimeType: form.leaveRegimeType,
          session: effectiveSession,
          ...(effectiveSession === LEAVE_SESSION.CUSTOM
            ? {
                startMinute: clockStringToMinutes(form.leaveStartTime),
                endMinute: clockStringToMinutes(form.leaveEndTime),
              }
            : {}),
        }
        break
      }

      case APPLICATION_TYPES.OVERTIME.LABEL:
        if (!form.employeeShiftId.trim()) {
          toast.error(VALIDATION.SHIFT_ID_REQUIRED)
          return
        }
        detail = { employeeShiftId: form.employeeShiftId.trim() }
        break

      case APPLICATION_TYPES.LATE_EARLY.LABEL:
        if (!form.employeeShiftId.trim()) {
          toast.error(VALIDATION.SHIFT_ID_REQUIRED)
          return
        }
        if (form.durationMinutes < 1 || form.durationMinutes > 480) {
          toast.error(VALIDATION.MINUTES_RANGE)
          return
        }
        detail = {
          employeeShiftId: form.employeeShiftId.trim(),
          durationMinutes: form.durationMinutes,
          isLate: form.isLate,
        }
        break

      case APPLICATION_TYPES.SHIFT_SWAP.LABEL:
        if (!form.employeeShiftId.trim()) {
          toast.error(VALIDATION.USER_SHIFT_REQUIRED)
          return
        }
        detail = { employeeShiftId: form.employeeShiftId.trim() }
        if (form.swapWithEmployeeId.trim()) {
          detail.swapWithEmployeeId = form.swapWithEmployeeId.trim()
        }
        if (form.swapWithShiftId.trim()) {
          detail.swapWithShiftId = form.swapWithShiftId.trim()
        }
        break

      case APPLICATION_TYPES.WORK_FROM_HOME.LABEL:
        detail = form.location.trim() ? { location: form.location.trim() } : {}
        break

      case APPLICATION_TYPES.RESIGNATION.LABEL:
        detail = {}
        break
    }

    const success = await submitApplication({
      type: selectedType,
      startDate: form.startDate,
      endDate: form.endDate || form.startDate,
      reason: form.reason || undefined,
      note: form.note || undefined,
      detail,
    })

    if (success) {
      onSuccess()
      onClose()
    }
  }

  return {
    form,
    setFormField,
    isSubmitting,
    handleSubmit,
  }
}
