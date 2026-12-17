import { PageCard, SectionHeader } from "@/components/common"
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

/**
 * PersonalEmployeeLinkForm Component.
 */
function PersonalEmployeeLinkForm({
  profile,
  employees,
  isEmployeesLoading,
  initialEmployeeId,
}: IPersonalEmployeeLinkFormProps) {
  const { t } = useLocale()
  const updateLink = useUpdatePersonalEmployeeLink()
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(initialEmployeeId)
  const activeEmployees = employees.filter((employee) => employee.status === EMPLOYEE_STATUS.ACTIVE)

  const handleSave = () => {
    const personalEmployeeId =
      selectedEmployeeId === PERSONAL_EMPLOYEE_LINK_SELF ? null : selectedEmployeeId

    updateLink.mutate(personalEmployeeId, {
      onSuccess: () => {
        toast.success(t("auth:profile.employeeLink.toasts.updateSuccess"))
      },
      onError: (error) => {
        toast.error(
          error instanceof Error
            ? error.message
            : t("auth:profile.employeeLink.toasts.updateFailed"),
        )
      },
    })
  }

  return (
    <div className="space-y-3 max-w-xl">
      <Select
        value={selectedEmployeeId}
        onValueChange={setSelectedEmployeeId}
        disabled={isEmployeesLoading || updateLink.isPending}
      >
        <SelectTrigger className="rounded-full">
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

      <p className="text-sm text-muted-foreground">
        {profile.personalEmployee
          ? t("auth:profile.employeeLink.currentlyLinked", {
              fullName: profile.personalEmployee.fullName,
            })
          : t("auth:profile.employeeLink.notLinked")}
      </p>

      <Button
        type="button"
        className="rounded-full"
        onClick={handleSave}
        disabled={updateLink.isPending || isEmployeesLoading}
      >
        {updateLink.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {t("auth:profile.employeeLink.saveButton")}
      </Button>
    </div>
  )
}

/**
 * PersonalEmployeeLinkSection Component.
 */
export function PersonalEmployeeLinkSection({ profile }: IPersonalEmployeeLinkSectionProps) {
  const { t } = useLocale()
  const { hasPermission } = usePermission()
  const canManageLink = hasPermission("employee.update")
  const { data: employeeData, isLoading: isEmployeesLoading } = useEmployees({
    page: 1,
    limit: SYSTEM_CONFIG.PAGINATION.BULK_LIMIT,
  })

  const employees = employeeData?.data ?? []
  const linkKey = profile.personalEmployee?.id ?? PERSONAL_EMPLOYEE_LINK_SELF

  return !canManageLink ? null : (
    <PageCard className="space-y-4">
      <SectionHeader title={t("auth:profile.employeeLink.title")} />
      <p className="text-sm text-muted-foreground">{t("auth:profile.employeeLink.description")}</p>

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
