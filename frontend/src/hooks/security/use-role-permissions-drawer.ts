import { useUpdateRolePermissions } from "@/hooks/security/queries/use-security-query"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { IPermission, IRole } from "@/types/security.types"

import { useMemo, useState } from "react"

/** Input options for `useRolePermissionsDrawer`. */
export interface IUseRolePermissionsDrawerOptions {
  selectedRole: IRole
  onClose: () => void
  rolePermissions: IPermission[]
  allPermissions: IPermission[]
}

/**
 * Manages role permission selection state, module grouping, dirty tracking,
 * and persistence for the role permissions panel.
 *
 * @param options - Active role, assigned/available permissions, and drawer close callback.
 * @returns Grouped permissions, selection state, mutation status, and toggle/save handlers.
 */
export function useRolePermissionsDrawer({
  selectedRole,
  onClose,
  rolePermissions,
  allPermissions,
}: IUseRolePermissionsDrawerOptions) {
  const { t } = useLocale()
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<string[]>(() =>
    rolePermissions.map((rp) => rp.id),
  )
  const [prevRolePermissions, setPrevRolePermissions] = useState<IPermission[]>(rolePermissions)

  if (rolePermissions !== prevRolePermissions) {
    setPrevRolePermissions(rolePermissions)
    setSelectedPermissionIds(rolePermissions.map((rp) => rp.id))
  }

  const updateRolePermissionsMutation = useUpdateRolePermissions()

  const hasChanges = useMemo(() => {
    const initialIds = rolePermissions.map((rp) => rp.id).sort()
    const currentIds = [...selectedPermissionIds].sort()
    return JSON.stringify(initialIds) !== JSON.stringify(currentIds)
  }, [rolePermissions, selectedPermissionIds])

  const handleTogglePermission = (permissionId: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedPermissionIds((prev) => prev.filter((id) => id !== permissionId))
    } else {
      setSelectedPermissionIds((prev) => [...prev, permissionId])
    }
  }

  const handleSavePermissions = async () => {
    try {
      await updateRolePermissionsMutation.mutateAsync({
        roleId: selectedRole.id,
        permissionIds: selectedPermissionIds,
      })
      toast.success(t("security:accessLogs.rolePermissions.toasts.updateSuccess"))
      onClose()
    } catch {
      toast.error(t("security:accessLogs.rolePermissions.toasts.updateError"))
    }
  }

  const groupedPermissions = useMemo(() => {
    const map = new Map<string, IPermission[]>()
    allPermissions.forEach((permission) => {
      const mod = permission.module || "other"
      const list = map.get(mod) ?? []
      list.push(permission)
      map.set(mod, list)
    })
    return Array.from(map.entries())
  }, [allPermissions])

  const isSystemAdmin = selectedRole.isSystem && selectedRole.name === "admin"

  return {
    t,
    selectedPermissionIds,
    groupedPermissions,
    hasChanges,
    isSystemAdmin,
    isSaving: updateRolePermissionsMutation.isPending,
    handleTogglePermission,
    handleSavePermissions,
  }
}
