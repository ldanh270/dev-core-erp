import { getRoleLabel } from "@/config/entities/employee.config"
import { useEmployeeEditRoleCheckboxes } from "@/hooks/employees/use-employee-edit-role-checkboxes"
import { useLocale } from "@/hooks/use-locale"
import type { IRole } from "@/types/security.types"

import { RefreshCw } from "lucide-react"

/** Props contract for `EmployeeEditRoleCheckboxes`. */
export interface IEmployeeEditRoleCheckboxesProps {
  allRoles: IRole[] | undefined
  initialRoleIds: string[]
  isLoadingRoles: boolean
  onSelectionChange: (roleIds: string[]) => void
}

/**
 * Renders the dynamic RBAC role checkbox list for employee editing.
 * UI only; selection state and parent synchronization live in `useEmployeeEditRoleCheckboxes`.
 *
 * @param props - Available roles, seeded role IDs, loading state, and change callback (`IEmployeeEditRoleCheckboxesProps`).
 */
export function EmployeeEditRoleCheckboxes({
  allRoles,
  initialRoleIds,
  isLoadingRoles,
  onSelectionChange,
}: IEmployeeEditRoleCheckboxesProps) {
  const { t } = useLocale()
  const { selectedRoleIds, toggleRole } = useEmployeeEditRoleCheckboxes({
    initialRoleIds,
    onSelectionChange,
  })

  if (isLoadingRoles) {
    return (
      <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-2">
        <RefreshCw className="size-3.5 animate-spin" />
        {t("employees:directoryWizard.editDrawer.loadingRoles")}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-2 pt-1">
      {allRoles?.map((role) => (
        <label
          key={role.id}
          className="flex items-center gap-2 text-xs text-foreground cursor-pointer select-none"
        >
          <input
            type="checkbox"
            checked={selectedRoleIds.includes(role.id)}
            onChange={(event) => toggleRole(role.id, event.target.checked)}
            className="size-3.5 rounded border-border text-primary"
          />
          <span>{getRoleLabel(role.name)}</span>
        </label>
      ))}
    </div>
  )
}
