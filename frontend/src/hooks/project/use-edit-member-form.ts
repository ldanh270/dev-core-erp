import { PROJECT_MEMBER_WORK_MODE } from "@/config/entities/project.config"
import { PROJECT_MESSAGES } from "@/config/messages/project.message"
import { useProjectRoles } from "@/hooks/project/use-project-role"
import { i18n } from "@/i18n"
import { projectApi } from "@/lib/api/project.api"
import { toast } from "@/lib/toast"
import type { IProjectMember } from "@/types/project.types"
import { extractErrorMessage } from "@/utils/error-helper"

import { type FormEvent, useCallback, useState } from "react"

import { useMutation, useQueryClient } from "@tanstack/react-query"

/** Options for the project member edit form state hook. */
export interface IUseEditMemberFormOptions {
  projectId: string
  member: IProjectMember
  isPartTime: boolean
  onClose: () => void
}

/**
 * Manages editable member fields, validation, and update mutation for `EditMemberForm`.
 *
 * @param options - Project ID, existing member record, schedule flag, and close callback.
 * @returns Controlled form fields, role options, loading/error state, and submit handler.
 */
export function useEditMemberForm({
  projectId,
  member,
  isPartTime,
  onClose,
}: IUseEditMemberFormOptions) {
  const queryClient = useQueryClient()
  const { data: roles = [] } = useProjectRoles(projectId)

  const [hourlyRate, setHourlyRate] = useState(() =>
    member.hourlyRate != null ? String(member.hourlyRate) : "",
  )
  const [workMode, setWorkMode] = useState(() => member.workMode || PROJECT_MEMBER_WORK_MODE.REMOTE)
  const [roleId, setRoleId] = useState(() => member.roleId || "")
  const [memberError, setMemberError] = useState<string | null>(null)

  const updateMemberMutation = useMutation({
    mutationFn: async () => {
      if (isPartTime && (!hourlyRate || Number(hourlyRate) <= 0)) {
        throw new Error(PROJECT_MESSAGES.PART_TIME_HOURLY_RATE_REQUIRED)
      }

      return projectApi.updateMember(projectId, member.employeeId, {
        hourlyRate: hourlyRate ? Number(hourlyRate) : null,
        workMode,
        roleId: roleId || null,
      })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["members", projectId] })
      onClose()
      toast.success(i18n.t("project:hooks.member.updateSuccess"))
    },
    onError: (err: unknown) => {
      setMemberError(extractErrorMessage(err))
    },
  })

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault()
      setMemberError(null)
      updateMemberMutation.mutate()
    },
    [updateMemberMutation],
  )

  return {
    roles,
    hourlyRate,
    setHourlyRate,
    workMode,
    setWorkMode,
    roleId,
    setRoleId,
    memberError,
    isPending: updateMemberMutation.isPending,
    handleSubmit,
  }
}
