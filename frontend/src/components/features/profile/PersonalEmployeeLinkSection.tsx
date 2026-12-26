import { PageCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PERSONAL_EMPLOYEE_LINK_SELF } from "@/config/entities/attendance.config"
import { EMPLOYEE_STATUS } from "@/config/entities/employee.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { useUpdatePersonalEmployeeLink } from "@/hooks/use-profile"
import { toast } from "@/lib/toast"
import type { IEmployee } from "@/types/employee.types"
import type { IProfileDto } from "@/types/profile.types"
import { extractErrorMessage } from "@/utils/error-helper"

import { useState } from "react"

import { Loader2 } from "lucide-react"

interface IPersonalEmployeeLinkSectionProps {
  profile: IProfileDto
}

interface IPersonalEmployeeLinkFormProps {
  profile: IProfileDto
  employees: IEmployee[]
  isEmployeesLoading: boolean
  initialEmployeeId: string
}

function PersonalEmployeeLinkForm({
  profile,
  employees,
  isEmployeesLoading,
  initialEmployeeId,
}: IPersonalEmployeeLinkFormProps) {
  const { t } = useLocale()
  const updateLink = useUpdatePersonalEmployeeLink()
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(initialEmployeeId)
  const activeEmployees = employees.filter(
    (employee) => employee.status === EMPLOYEE_STATUS.ACTIVE && employee.id !== profile.id,
  )
  const isUnchanged = selectedEmployeeId === initialEmployeeId

  const handleSave = () => {
    const personalEmployeeId =
      selectedEmployeeId === PERSONAL_EMPLOYEE_LINK_SELF ? null : selectedEmployeeId

    updateLink.mutate(personalEmployeeId, {
      onSuccess: () => {
        toast.success(t("auth:profile.employeeLink.toasts.updateSuccess"))
      },
      onError: (error) => {
        toast.error(
          extractErrorMessage(error) || t("auth:profile.employeeLink.toasts.updateFailed"),
        )
      },
    })
  }

  return (
    <div className="space-y-3">
      <Select
        value={selectedEmployeeId}
        onValueChange={setSelectedEmployeeId}
        disabled={isEmployeesLoading || updateLink.isPending}
      >
        <SelectTrigger className="w-full rounded-full">
          <SelectValue placeholder={t("auth:profile.employeeLink.selectPlaceholder")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={PERSONAL_EMPLOYEE_LINK_SELF}>
            {t("auth:profile.employeeLink.useOwnAccount", { fullName: profile.fullName })}
          </SelectItem>
          {activeEmployees.map((employee) => (
            <SelectItem key={employee.id} value={employee.id}>
              {employee.fullName} — {employee.email}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <p className="text-xs text-muted-foreground">
        {profile.personalEmployee
          ? t("auth:profile.employeeLink.currentlyLinked", {
              fullName: profile.personalEmployee.fullName,
            })
          : t("auth:profile.employeeLink.notLinked")}
      </p>

      <Button
        type="button"
        className="w-full rounded-full cursor-pointer"
        onClick={handleSave}
        disabled={updateLink.isPending || isEmployeesLoading || isUnchanged}
      >
        {updateLink.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
        {t("auth:profile.employeeLink.saveButton")}
      </Button>
    </div>
  )
}

/**
 * Links an admin account to a physical HR employee record for schedule and attendance scanning.
 * Only queries the employee list when the signed-in user holds `employee.update`.
 */
export function PersonalEmployeeLinkSection({ profile }: IPersonalEmployeeLinkSectionProps) {
  const { t } = useLocale()
  const { hasPermission } = usePermission()
  const canManageLink = hasPermission("employee.update")
  const { data: employeeData, isLoading: isEmployeesLoading } = useEmployees(
    {
      page: 1,
      limit: SYSTEM_CONFIG.PAGINATION.BULK_LIMIT,
    },
    { enabled: canManageLink },
  )

  if (!canManageLink) return null

  const employees = employeeData?.data ?? []
  const linkKey = profile.personalEmployee?.id ?? PERSONAL_EMPLOYEE_LINK_SELF

  return (
    <PageCard
      title={t("auth:profile.employeeLink.title")}
      description={t("auth:profile.employeeLink.description")}
      bodyClassName="space-y-4"
    >
      <PersonalEmployeeLinkForm
        key={linkKey}
        profile={profile}
        employees={employees}
        isEmployeesLoading={isEmployeesLoading}
        initialEmployeeId={linkKey}
      />
    </PageCard>
  )
}
