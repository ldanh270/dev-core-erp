import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useRolePermissionsDrawer } from "@/hooks/security/use-role-permissions-drawer"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IPermission, IRole } from "@/types/security.types"

import { RefreshCw } from "lucide-react"

/** Props contract for `RolePermissionsPanel`. */
export interface IRolePermissionsPanelProps {
  selectedRole: IRole
  onClose: () => void
  rolePermissions?: IPermission[]
  allPermissions?: IPermission[]
  isLoadingRolePerms?: boolean
}

/**
 * Renders the role permissions configuration drawer body with a loading fallback
 * and module-grouped switches. State and save mutations live in `useRolePermissionsDrawer`.
 *
 * @param props - Target role, permission lists, loading flag, and close handler (`IRolePermissionsPanelProps`).
 */
export function RolePermissionsPanel({
  selectedRole,
  onClose,
  rolePermissions = [],
  allPermissions = [],
  isLoadingRolePerms = false,
}: IRolePermissionsPanelProps) {
  const { t } = useLocale()

  if (isLoadingRolePerms) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <RefreshCw className="size-7 animate-spin text-muted-foreground" />
        <p className="mt-3 text-xs text-muted-foreground">
          {t("security:accessLogs.rolePermissions.drawer.loading")}
        </p>
      </div>
    )
  }

  return (
    <RolePermissionsPanelContent
      key={selectedRole.id}
      selectedRole={selectedRole}
      onClose={onClose}
      rolePermissions={rolePermissions}
      allPermissions={allPermissions}
    />
  )
}

/** Internal props contract for `RolePermissionsPanelContent`. */
interface IRolePermissionsPanelContentProps {
  selectedRole: IRole
  onClose: () => void
  rolePermissions: IPermission[]
  allPermissions: IPermission[]
}

/**
 * Renders grouped permission toggles and footer save actions for a resolved role.
 * Keyed by `selectedRole.id` so local state resets cleanly when switching roles.
 *
 * @param props - Role identity, assigned permissions, catalog permissions, and close callback.
 */
function RolePermissionsPanelContent({
  selectedRole,
  onClose,
  rolePermissions,
  allPermissions,
}: IRolePermissionsPanelContentProps) {
  const {
    t,
    selectedPermissionIds,
    groupedPermissions,
    hasChanges,
    isSystemAdmin,
    isSaving,
    handleTogglePermission,
    handleSavePermissions,
  } = useRolePermissionsDrawer({
    selectedRole,
    onClose,
    rolePermissions,
    allPermissions,
  })

  return (
    <div className="flex h-full min-h-0 flex-col justify-between">
      <div className="min-h-0 flex-1 overflow-y-auto pr-1 focus-visible:outline-none">
        <div className="space-y-6">
          {groupedPermissions.map(([moduleName, perms]) => (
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
                {perms.map((permission) => {
                  const isChecked = selectedPermissionIds.includes(permission.id)
                  return (
                    <div
                      key={permission.id}
                      className="flex items-center justify-between rounded-lg border border-border/40 bg-muted/5 p-2.5"
                    >
                      <div className="flex flex-col pr-4">
                        <span className={cn(TYPOGRAPHY.CELL_PRIMARY, "font-bold leading-snug")}>
                          {permission.name}
                        </span>
                        <span className={cn(TYPOGRAPHY.CELL_SECONDARY, "mt-0.5")}>
                          {permission.description || permission.code}
                        </span>
                      </div>
                      <Switch
                        checked={isChecked}
                        disabled={isSystemAdmin}
                        onCheckedChange={() => {
                          handleTogglePermission(permission.id, isChecked)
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
          disabled={isSaving}
          className="rounded-full text-xs font-semibold"
        >
          {t("security:accessLogs.common.cancel")}
        </Button>
        <Button
          size="sm"
          onClick={() => {
            void handleSavePermissions()
          }}
          disabled={isSaving || !hasChanges || isSystemAdmin}
          className="rounded-full text-xs font-semibold"
        >
          {isSaving
            ? t("security:accessLogs.common.saving")
            : t("security:accessLogs.common.saveChanges")}
        </Button>
      </div>
    </div>
  )
}
