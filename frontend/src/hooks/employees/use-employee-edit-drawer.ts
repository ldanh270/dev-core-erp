import { useEmployeeEditModal } from "@/hooks/employees/use-employee-edit-modal"
import { useEmployeeWeeklyScheduleSection } from "@/hooks/employees/use-employee-weekly-schedule-section"
import {
  useEmployeeRoles,
  useRoles,
  useUpdateEmployeeRoles,
} from "@/hooks/security/queries/use-security-query"
import { useLocale } from "@/hooks/use-locale"
import { usePositions } from "@/hooks/use-position-query"
import { toast } from "@/lib/toast"
import type { IEmployee } from "@/types/employee.types"
import { isPartTimeWorkSchedule } from "@/utils/employee/is-part-time-work-schedule.util"

import { useCallback, useState } from "react"

/** Configuration parameters accepted by `useEmployeeEditDrawer`. */
export interface IUseEmployeeEditDrawerParams {
  employee: IEmployee | null
  isOpen: boolean
  onClose: () => void
}

/**
 * Orchestrates employee profile editing, RBAC role updates, weekly schedule persistence,
 * and toast feedback for `EmployeeEditDrawer`.
 *
 * @param params - Active employee record, drawer open flag, and close handler.
 * @returns Form controls, reference datasets, schedule state, role selection state, and submit handler.
 */
export function useEmployeeEditDrawer({ employee, isOpen, onClose }: IUseEmployeeEditDrawerParams) {
  const { t } = useLocale()
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    onSubmitEmployee,
    errors,
    isPending: isEmployeePending,
  } = useEmployeeEditModal(employee, isOpen)

  const { data: positions = [] } = usePositions()
  const weeklySchedule = useEmployeeWeeklyScheduleSection(employee?.id, isOpen)
  const { data: allRoles } = useRoles()
  const { data: employeeRoles } = useEmployeeRoles(employee?.id || "")
  const updateEmployeeRoles = useUpdateEmployeeRoles()

  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([])
  const roleSeedKey = employeeRoles?.map((role) => role.id).join(",") ?? ""
  const [prevRoleSeed, setPrevRoleSeed] = useState(roleSeedKey)

  if (roleSeedKey !== prevRoleSeed) {
    setPrevRoleSeed(roleSeedKey)
    setSelectedRoleIds(employeeRoles?.map((role) => role.id) ?? [])
  }

  const handleRoleSelectionChange = useCallback((roleIds: string[]) => {
    setSelectedRoleIds(roleIds)
  }, [])

  const onSubmit = handleSubmit(async (data) => {
    if (!employee) return
    try {
      await onSubmitEmployee(data)
      await updateEmployeeRoles.mutateAsync({
        employeeId: employee.id,
        roleIds: selectedRoleIds,
        version: employee.version || 1,
      })
      const scheduleApplied = await weeklySchedule.applyIfNeeded()
      toast.success(
        scheduleApplied
          ? t("employees:directoryWizard.editDrawer.updateSuccessWithSchedule")
          : t("employees:directoryWizard.editDrawer.updateSuccess"),
      )
      onClose()
    } catch (err) {
      const apiError = err as { response?: { data?: { error?: { message?: string } } } }
      const message = apiError.response?.data?.error?.message
      if (message) {
        toast.error(message)
      }
    }
  })

  const isPending = isEmployeePending || weeklySchedule.isPending || updateEmployeeRoles.isPending
  const isWeeklyScheduleHidden = employee
    ? isPartTimeWorkSchedule({
        workScheduleType: watch("workScheduleType") ?? employee.workScheduleType,
        employeeType: watch("employeeType") ?? employee.employeeType,
      })
    : true

  return {
    register,
    watch,
    setValue,
    errors,
    positions,
    weeklySchedule,
    allRoles,
    employeeRoles,
    selectedRoleIds,
    handleRoleSelectionChange,
    onSubmit,
    isPending,
    isWeeklyScheduleHidden,
  }
}
