import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useUpdateRolePermissions } from "@/hooks/security/queries/use-security-query"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import type { IPermission, IRole } from "@/types/security.types"

import { useMemo, useState } from "react"

import { RefreshCw } from "lucide-react"

/**
 * Props for RolePermissionsPanel component.
 */
export interface IRolePermissionsPanelProps {
  selectedRole: IRole
  onClose: () => void
  rolePermissions?: IPermission[]
  allPermissions?: IPermission[]
  isLoadingRolePerms?: boolean
}

/**
 * Reusable panel with permission switches grouped by resource module for configuring role rights.
 */
export function RolePermissionsPanel({
  selectedRole,
  onClose,
  rolePermissions = [],
  allPermissions = [],
  isLoadingRolePerms = false,
}: IRolePermissionsPanelProps) {
  const { t } = useLocale()

  return isLoadingRolePerms ? (
    <div className="flex flex-col items-center justify-center py-12">
      <RefreshCw className="size-7 animate-spin text-muted-foreground" />
      <p className="mt-3 text-xs text-muted-foreground">
        {t("security:accessLogs.rolePermissions.drawer.loading")}
      </p>
    </div>
  ) : (
    <RolePermissionsPanelContent
      key={selectedRole.id}
      selectedRole={selectedRole}
      onClose={onClose}
      rolePermissions={rolePermissions}
      allPermissions={allPermissions}
    />
  )
}

interface IRolePermissionsPanelContentProps {
  selectedRole: IRole
  onClose: () => void
  rolePermissions: IPermission[]
  allPermissions: IPermission[]
}

function RolePermissionsPanelContent({
  selectedRole,
  onClose,
  rolePermissions,
  allPermissions,
}: IRolePermissionsPanelContentProps) {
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
    allPermissions.forEach((p) => {
      const mod = p.module || "other"
      const list = map.get(mod) ?? []
      list.push(p)
      map.set(mod, list)
    })
    return Object.fromEntries(map)
  }, [allPermissions])

  const isSystemAdmin = selectedRole.isSystem && selectedRole.name === "admin"

  return (
    <div className="flex h-full min-h-0 flex-col justify-between">
      <div className="min-h-0 flex-1 overflow-y-auto pr-1 focus-visible:outline-none">
        <div className="space-y-6">
          {Object.entries(groupedPermissions).map(([moduleName, perms]) => (
            <div key={moduleName} className="space-y-2">
              <h3
                className={cn(
                  TYPOGRAPHY.TABLE_HEADER,
                  "border-b border-border/40 pb-1 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground",
                )}
              >
                {moduleName}
              </h3>
              <div className="space-y-2.5">
                {perms.map((p) => {
                  const isChecked = selectedPermissionIds.includes(p.id)
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg border border-border/40 bg-muted/5 p-2.5"
                    >
                      <div className="flex flex-col pr-4">
                        <span className={cn(TYPOGRAPHY.CELL_PRIMARY, "font-bold leading-snug")}>
                          {p.name}
                        </span>
                        <span className={cn(TYPOGRAPHY.CELL_SECONDARY, "mt-0.5")}>
                          {p.description || p.code}
                        </span>
                      </div>
                      <Switch
                        checked={Boolean(isChecked)}
                        disabled={isSystemAdmin}
                        onCheckedChange={() => {
                          handleTogglePermission(p.id, Boolean(isChecked))
                        }}
                      />
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex shrink-0 items-center justify-end gap-2 border-t border-border/60 pt-4">
        <Button
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={updateRolePermissionsMutation.isPending}
          className="rounded-full text-xs font-semibold"
        >
          {t("security:accessLogs.common.cancel")}
        </Button>
        <Button
          size="sm"
          onClick={handleSavePermissions}
          disabled={updateRolePermissionsMutation.isPending || !hasChanges || isSystemAdmin}
          className="rounded-full text-xs font-semibold"
        >
          {updateRolePermissionsMutation.isPending
            ? t("security:accessLogs.common.saving")
            : t("security:accessLogs.common.saveChanges")}
        </Button>
      </div>
    </div>
  )
}
