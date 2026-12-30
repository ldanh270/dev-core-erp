import { useCallback, useEffect, useState } from "react"

/** Configuration parameters accepted by `useEmployeeEditRoleCheckboxes`. */
export interface IUseEmployeeEditRoleCheckboxesParams {
  initialRoleIds: string[]
  onSelectionChange: (roleIds: string[]) => void
}

/**
 * Encapsulates selected RBAC role IDs, parent synchronization on seed load,
 * and checkbox toggle handling for `EmployeeEditRoleCheckboxes`.
 *
 * @param params - Initial role IDs loaded for the employee and parent selection callback.
 * @returns Active selected role IDs and a memoized toggle handler.
 */
export function useEmployeeEditRoleCheckboxes({
  initialRoleIds,
  onSelectionChange,
}: IUseEmployeeEditRoleCheckboxesParams) {
  const [selectedRoleIds, setSelectedRoleIds] = useState(initialRoleIds)

  useEffect(() => {
    setSelectedRoleIds(initialRoleIds)
    onSelectionChange(initialRoleIds)
  }, [initialRoleIds, onSelectionChange])

  useEffect(() => {
    onSelectionChange(selectedRoleIds)
  }, [onSelectionChange, selectedRoleIds])

  const toggleRole = useCallback((roleId: string, checked: boolean) => {
    setSelectedRoleIds((previous) =>
      checked ? [...previous, roleId] : previous.filter((id) => id !== roleId),
    )
  }, [])

  return {
    selectedRoleIds,
    toggleRole,
  }
}
