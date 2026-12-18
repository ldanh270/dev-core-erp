import { PageContainer, PageHeader } from "@/components/common"
import { RolePermissionsDrawer } from "@/components/features/security/RolePermissionsDrawer"
import { RolePermissionsGrid } from "@/components/features/security/RolePermissionsGrid"
import { useRolePermissionsManagement } from "@/hooks/security/use-role-permissions-management"
import { useLocale } from "@/hooks/use-locale"

/**
 * RolePermissions page component.
 * Pure orchestrator managing role permissions configuration and drawer state.
 */
export default function RolePermissions() {
  const { t } = useLocale()
  const {
    selectedRole,
    roles,
    isLoadingRoles,
    isErrorRoles,
    refetchRoles,
    allPermissions,
    rolePermissions,
    isLoadingRolePerms,
    handleOpenRoleDetail,
    handleCloseDrawer,
  } = useRolePermissionsManagement()

  return (
    <PageContainer variant="default">
      <PageHeader
        title={t("security:accessLogs.rolePermissions.title")}
        description={t("security:accessLogs.rolePermissions.description")}
      />

      <RolePermissionsGrid
        roles={roles}
        isLoading={isLoadingRoles}
        isError={isErrorRoles}
        onRetry={() => {
          void refetchRoles()
        }}
        onOpenRoleDetail={handleOpenRoleDetail}
      />

      <RolePermissionsDrawer
        selectedRole={selectedRole}
        onClose={handleCloseDrawer}
        rolePermissions={rolePermissions}
        allPermissions={allPermissions}
        isLoadingRolePerms={isLoadingRolePerms}
      />
    </PageContainer>
  )
}
