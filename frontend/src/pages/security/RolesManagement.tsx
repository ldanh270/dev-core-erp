import { PageContainer, PageHeader } from "@/components/common"
import { RoleCardsGrid } from "@/components/features/security/RoleCardsGrid"
import { RoleFormDialog } from "@/components/features/security/RoleFormDialog"
import { RoleMembersDrawer } from "@/components/features/security/RoleMembersDrawer"
import { RolesHeaderActions } from "@/components/features/security/RolesHeaderActions"
import { useRolesManagement } from "@/hooks/security/use-roles-management"
import { useLocale } from "@/hooks/use-locale"

/**
 * RolesManagement page component.
 * Pure orchestrator managing role listings, creation, edits, and member roster inspection.
 */
export default function RolesManagement() {
  const { t } = useLocale()
  const {
    roles,
    isLoadingRoles,
    isErrorRoles,
    refetchRoles,
    selectedRole,
    drawerPage,
    setDrawerPage,
    totalDrawerPages,
    roleMembers,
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

      <RoleMembersDrawer
        selectedRole={selectedRole}
        onClose={handleCloseDrawer}
        members={roleMembers}
        isLoading={isLoadingUsers}
        isPlaceholderData={isPlaceholderData}
        isError={isErrorUsers}
        onRetry={() => {
          void refetchUsers()
        }}
        currentPage={drawerPage}
        totalPages={totalDrawerPages}
        onPageChange={setDrawerPage}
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
