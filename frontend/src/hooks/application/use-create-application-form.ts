import { LEAVE_SESSION } from "@/config/entities/attendance.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useSubmitApplication } from "@/hooks/application/use-submit-application"
import { type IApprover, employeeApi } from "@/lib/api/employee.api"
import { getMyProfile } from "@/lib/api/profile.api"
import type { IEmployee } from "@/types/employee.types"

import { useEffect, useState } from "react"

import { useNavigate } from "react-router-dom"

import {
  type IApplicationFormState,
  combineDateAndTime,
  getInitialFormState,
} from "./application-form.types"
import { buildApplicationPayload } from "./build-application-payload.util"
import { validateApplicationForms } from "./validate-application-forms.util"

export type { IApplicationFormState }
export { getInitialFormState, combineDateAndTime }

/** Manages application creation state, validation, and submission. */
export function useCreateApplicationForm(type: string) {
  const navigate = useNavigate()
  const { isSubmitting, submitApplication, submitBulkApplications } = useSubmitApplication()

  const [assignedToId, setAssignedToId] = useState("")
  const [forms, setForms] = useState<IApplicationFormState[]>([getInitialFormState()])

  const [approvers, setApprovers] = useState<IApprover[]>([])
  const [employees, setEmployees] = useState<IEmployee[]>([])

  useEffect(() => {
    void Promise.all([
      employeeApi.getApprovers().catch(() => [] as IApprover[]),
      getMyProfile().catch(() => null),
    ]).then(([loadedApprovers, myProfile]) => {
      setApprovers(loadedApprovers)
      if (myProfile?.managerId && loadedApprovers.some((a) => a.id === myProfile.managerId)) {
        setAssignedToId((prev) => prev || myProfile.managerId || "")
      }
    })
    employeeApi
      .list({ limit: SYSTEM_CONFIG.PAGINATION.BULK_LIMIT })
      .then((res) => {
        setEmployees(res.data)
      })
      .catch(() => {})
  }, [])

  const addForm = () => {
    setForms((prev) => [...prev, getInitialFormState()])
  }

  const removeForm = (index: number) => {
    setForms((prev) => prev.filter((_, i) => i !== index))
  }

  const updateForm = <K extends keyof IApplicationFormState>(
    index: number,
    k: K,
    v: IApplicationFormState[K],
  ) => {
    setForms((prev) =>
      prev.map((f, i) => {
        if (i !== index) return f
        const next = { ...f, [k]: v }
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
      }),
    )
  }

  /** Validates every application item and submits a single or bulk payload. */
  const handleSubmit = async () => {
    if (!validateApplicationForms(forms, type, assignedToId)) {
      return
    }

    try {
      const payload = buildApplicationPayload(forms, type, assignedToId)

      let success = false
      if (payload.length === 1) {
        success = await submitApplication(payload[0] as Parameters<typeof submitApplication>[0])
      } else {
        success = await submitBulkApplications(
          payload as Parameters<typeof submitBulkApplications>[0],
        )
      }

      if (success) {
        navigate(-1)
      }
    } catch {
      // isSubmitting handles the toast
    }
  }

  return {
    forms,
    assignedToId,
    setAssignedToId,
    addForm,
    removeForm,
    updateForm,
    approvers,
    employees,
    isSubmitting,
    handleSubmit,
  }
}
