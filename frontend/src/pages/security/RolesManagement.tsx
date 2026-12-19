import { PageContainer, PageHeader } from "@/components/common"
import { RoleCardsGrid } from "@/components/features/security/RoleCardsGrid"
import { RoleDetailDrawer } from "@/components/features/security/RoleDetailDrawer"
import { RoleFormDialog } from "@/components/features/security/RoleFormDialog"
import { RolesHeaderActions } from "@/components/features/security/RolesHeaderActions"
import { useRolesManagement } from "@/hooks/security/use-roles-management"
import { useLocale } from "@/hooks/use-locale"

/**
 * RolesManagement page component.
 * Unified orchestrator managing role definitions, permission configuration, and member rosters.
 */
export default function RolesManagement() {
  const { t } = useLocale()
  const {
    roles,
    isLoadingRoles,
    isErrorRoles,
    refetchRoles,
    selectedRole,
    activeDrawerTab,
    setActiveDrawerTab,
    drawerPage,
    setDrawerPage,
    totalDrawerPages,
    roleMembers,
    allPermissions,
    rolePermissions,
    isLoadingRolePerms,
    isLoadingUsers,
    isErrorUsers,
    refetchUsers,
    isPlaceholderData,
    isCreateOpen,
    isEditOpen,
    editingRole,
    isCreatePending,
    isUpdatePending,
    handleOpenRoleDetail,
    handleCloseDrawer,
    handleOpenCreate,
    handleCloseCreate,
    handleOpenEdit,
    handleCloseEdit,
    handleCreateRole,
    handleUpdateRole,
    handleDeleteRole,
  } = useRolesManagement()

  return (
    <PageContainer variant="default">
      <PageHeader
        title={t("security:accessLogs.roles.title")}
        description={t("security:accessLogs.roles.description")}
        actions={<RolesHeaderActions onOpenCreate={handleOpenCreate} />}
      />

      <RoleCardsGrid
        roles={roles}
        isLoading={isLoadingRoles}
        isError={isErrorRoles}
        onRetry={() => {
          void refetchRoles()
        }}
        onOpenDetail={handleOpenRoleDetail}
        onOpenEdit={handleOpenEdit}
        onDeleteRole={handleDeleteRole}
      />

      <RoleDetailDrawer
        selectedRole={selectedRole}
        activeTab={activeDrawerTab}
        onTabChange={setActiveDrawerTab}
        onClose={handleCloseDrawer}
        members={roleMembers}
        isLoadingMembers={isLoadingUsers}
        isPlaceholderMembers={isPlaceholderData}
        isErrorMembers={isErrorUsers}
        onRetryMembers={() => {
          void refetchUsers()
        }}
        currentPage={drawerPage}
        totalPages={totalDrawerPages}
        onPageChange={setDrawerPage}
        rolePermissions={rolePermissions}
        allPermissions={allPermissions}
        isLoadingRolePerms={isLoadingRolePerms}
      />

      <RoleFormDialog
        open={isCreateOpen}
        mode="create"
        onOpenChange={handleCloseCreate}
        onSubmit={handleCreateRole}
        isPending={isCreatePending}
      />

      <RoleFormDialog
        open={isEditOpen}
        mode="edit"
        role={editingRole}
        onOpenChange={handleCloseEdit}
        onSubmit={handleUpdateRole}
        isPending={isUpdatePending}
      />
    </PageContainer>
  )
}
