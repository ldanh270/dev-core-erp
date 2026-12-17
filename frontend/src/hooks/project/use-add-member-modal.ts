import { PROJECT_MEMBER_WORK_MODE } from "@/config/entities/project.config"
import { PROJECT_MESSAGES } from "@/config/messages/project.message"
import { useProjectRoles } from "@/hooks/project/use-project-role"
import { i18n } from "@/i18n"
import { projectApi } from "@/lib/api/project.api"
import { toast } from "@/lib/toast"
import type { IEmployee } from "@/types/employee.types"
import type { IProjectMember } from "@/types/project.types"
import { isPartTimeWorkSchedule } from "@/utils/employee/is-part-time-work-schedule.util"
import { extractErrorMessage } from "@/utils/error-helper"

import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react"

import { useMutation, useQueryClient } from "@tanstack/react-query"

export const ADD_MEMBER_NONE_VALUE = "none"

/** Options for the add-project-member dialog hook. */
export interface IUseAddMemberModalOptions {
  projectId: string
  members: IProjectMember[]
  allEmployees: IEmployee[]
  teamLeaderId?: string | null
  onOpenChange: (open: boolean) => void
}

/**
 * Manages form state, validation, available employee filtering, and submission for `AddMemberModal`.
 *
 * @param options - Project context, member lists, and dialog visibility callback.
 * @returns Form fields, derived options, loading/error state, and event handlers.
 */
export function useAddMemberModal({
  projectId,
  members,
  allEmployees,
  teamLeaderId,
  onOpenChange,
}: IUseAddMemberModalOptions) {
  const queryClient = useQueryClient()
  const { data: roles = [] } = useProjectRoles(projectId)

  const [memberEmployeeId, setMemberEmployeeId] = useState(ADD_MEMBER_NONE_VALUE)
  const [hourlyRate, setHourlyRate] = useState("")
  const [workMode, setWorkMode] = useState<string>(PROJECT_MEMBER_WORK_MODE.REMOTE)
  const [roleId, setRoleId] = useState("")
  const [memberError, setMemberError] = useState<string | null>(null)

  useEffect(() => {
    if (roles.length > 0 && !roleId) {
      const devRole = roles.find((role) => role.code === "developer")
      setRoleId(devRole ? devRole.id : roles[0].id)
    }
  }, [roles, roleId])

  const selectedEmployee = useMemo(
    () => allEmployees.find((emp) => emp.id === memberEmployeeId),
    [allEmployees, memberEmployeeId],
  )
  const isPartTime = selectedEmployee ? isPartTimeWorkSchedule(selectedEmployee) : false

  const availableEmployees = useMemo(
    () =>
      allEmployees.filter(
        (emp) => !members.some((member) => member.employeeId === emp.id) && emp.id !== teamLeaderId,
      ),
    [allEmployees, members, teamLeaderId],
  )

  const resetForm = useCallback(() => {
    setMemberEmployeeId(ADD_MEMBER_NONE_VALUE)
    setHourlyRate("")
    setWorkMode(PROJECT_MEMBER_WORK_MODE.REMOTE)
    const devRole = roles.find((role) => role.code === "developer")
    setRoleId(devRole ? devRole.id : roles[0]?.id || "")
    setMemberError(null)
  }, [roles])

  const addMemberMutation = useMutation({
    mutationFn: async () => {
      if (memberEmployeeId === ADD_MEMBER_NONE_VALUE) {
        throw new Error(i18n.t("project:hooks.member.selectEmployeeRequired"))
      }
      if (isPartTime && (!hourlyRate || Number(hourlyRate) <= 0)) {
        throw new Error(PROJECT_MESSAGES.PART_TIME_HOURLY_RATE_REQUIRED)
      }

      return projectApi.addMember(projectId, {
        employeeId: memberEmployeeId,
        hourlyRate: hourlyRate ? Number(hourlyRate) : null,
        workMode,
        roleId: roleId || null,
      })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["members", projectId] })
      resetForm()
      onOpenChange(false)
      toast.success(i18n.t("project:hooks.member.addSuccess"))
    },
    onError: (err: unknown) => {
      setMemberError(extractErrorMessage(err))
    },
  })

  const handleClose = useCallback(() => {
    resetForm()
    onOpenChange(false)
  }, [onOpenChange, resetForm])

  const handleDialogOpenChange = useCallback(
    (open: boolean) => {
      if (!open) handleClose()
      else onOpenChange(true)
    },
    [handleClose, onOpenChange],
  )

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault()
      setMemberError(null)
      addMemberMutation.mutate()
    },
    [addMemberMutation],
  )

  return {
    roles,
    availableEmployees,
    memberEmployeeId,
    setMemberEmployeeId,
    hourlyRate,
    setHourlyRate,
    workMode,
    setWorkMode,
    roleId,
    setRoleId,
    isPartTime,
    memberError,
    isPending: addMemberMutation.isPending,
    handleClose,
    handleDialogOpenChange,
    handleSubmit,
  }
}
