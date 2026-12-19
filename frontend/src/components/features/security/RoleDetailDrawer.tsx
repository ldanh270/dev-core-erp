import { AppDrawer } from "@/components/common"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IEmployee } from "@/types/employee.types"
import type { IPermission, IRole } from "@/types/security.types"
import { resolveRoleTitle } from "@/utils/security/resolve-role-title"

import { FolderLock, ShieldCheck, Users } from "lucide-react"

import { RoleMembersPanel } from "./RoleMembersDrawer"
import { RolePermissionsPanel } from "./RolePermissionsDrawer"

export type RoleDetailTab = "permissions" | "members"

/** Props for the unified RoleDetailDrawer component. */
export interface IRoleDetailDrawerProps {
  selectedRole: IRole | null
  activeTab: RoleDetailTab
  onTabChange: (tab: RoleDetailTab) => void
  onClose: () => void
  members: IEmployee[]
  isLoadingMembers: boolean
  isPlaceholderMembers?: boolean
  isErrorMembers: boolean
  onRetryMembers: () => void
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  rolePermissions?: IPermission[]
  allPermissions?: IPermission[]
  isLoadingRolePerms?: boolean
}

/**
 * Unified role drawer combining permission configuration and paginated member roster under one shell.
 */
export function RoleDetailDrawer({
  selectedRole,
  activeTab,
  onTabChange,
  onClose,
  members,
  isLoadingMembers,
  isPlaceholderMembers,
  isErrorMembers,
  onRetryMembers,
  currentPage,
  totalPages,
  onPageChange,
  rolePermissions = [],
  allPermissions = [],
  isLoadingRolePerms = false,
}: IRoleDetailDrawerProps) {
  const { t } = useLocale()
  const roleTitle = selectedRole ? resolveRoleTitle(selectedRole.name) : ""

  return (
    <AppDrawer
      isOpen={Boolean(selectedRole)}
      onClose={onClose}
      widthClassName="w-full sm:max-w-[34rem]"
    >
      {selectedRole ? (
        <div className="flex h-full min-h-0 flex-col p-6">
          <div className="mb-4 shrink-0 pt-6">
            <div className="mb-1 flex items-center gap-2">
              <FolderLock className="size-5 text-primary" />
              <h2 className={cn(TYPOGRAPHY.MODAL_TITLE, "text-foreground")}>{roleTitle}</h2>
            </div>
            <p className={cn(TYPOGRAPHY.MODAL_DESCRIPTION, "mt-1")}>
              {selectedRole.description || t("security:accessLogs.common.noDescription")}
            </p>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={(value) => {
              onTabChange(value as RoleDetailTab)
            }}
            className="flex min-h-0 flex-1 flex-col gap-4"
          >
            <TabsList className="grid w-full shrink-0 grid-cols-2">
              <TabsTrigger value="permissions" className="gap-1.5 text-xs font-semibold">
                <ShieldCheck className="size-3.5" />
                <span>
                  {t("security:accessLogs.roles.tabs.permissions")} (
                  {selectedRole.permissionsCount ?? 0})
                </span>
              </TabsTrigger>
              <TabsTrigger value="members" className="gap-1.5 text-xs font-semibold">
                <Users className="size-3.5" />
                <span>
                  {t("security:accessLogs.roles.tabs.members")} ({selectedRole.employeesCount ?? 0})
                </span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="permissions" className="mt-0 flex min-h-0 flex-1 flex-col">
              <RolePermissionsPanel
                selectedRole={selectedRole}
                onClose={onClose}
                rolePermissions={rolePermissions}
                allPermissions={allPermissions}
                isLoadingRolePerms={isLoadingRolePerms}
              />
            </TabsContent>

            <TabsContent value="members" className="mt-0 flex min-h-0 flex-1 flex-col">
              <RoleMembersPanel
                members={members}
                isLoading={isLoadingMembers}
                isPlaceholderData={isPlaceholderMembers}
                isError={isErrorMembers}
                onRetry={onRetryMembers}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={onPageChange}
              />
            </TabsContent>
          </Tabs>
        </div>
      ) : null}
    </AppDrawer>
  )
}
