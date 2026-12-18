import { useConfirm } from "@/components/common"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import {
  useCreateRole,
  useDeleteRole,
  useRoles,
  useUpdateRole,
} from "@/hooks/security/queries/use-security-query"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { IRole } from "@/types/security.types"

import { useCallback, useState } from "react"

/**
 * Custom hook orchestrating role definitions, create/edit modals, member lists, and deletion mutations.
 */
export function useRolesManagement() {
  const { t } = useLocale()
  const confirm = useConfirm()
  const [selectedRole, setSelectedRole] = useState<IRole | null>(null)
  const [drawerPage, setDrawerPage] = useState(1)

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingRole, setEditingRole] = useState<IRole | null>(null)

  const {
    data: rolesData,
    isLoading: isLoadingRoles,
    isError: isErrorRoles,
    refetch: refetchRoles,
  } = useRoles()

  const createRoleMutation = useCreateRole()
  const updateRoleMutation = useUpdateRole()
  const deleteRoleMutation = useDeleteRole()

  const {
    data: roleUsers,
    isLoading: isLoadingUsers,
    isError: isErrorUsers,
    refetch: refetchUsers,
    isPlaceholderData,
  } = useEmployees(
    {
      roleId: selectedRole?.id || undefined,
      page: drawerPage,
      limit: 8,
    },
    {
      enabled: !!selectedRole?.id,
    },
  )

  const handleOpenRoleDetail = useCallback((role: IRole) => {
    setSelectedRole(role)
    setDrawerPage(1)
  }, [])

  const handleCloseDrawer = useCallback(() => {
    setSelectedRole(null)
  }, [])

  const handleOpenCreate = useCallback(() => {
    setIsCreateOpen(true)
  }, [])

  const handleCloseCreate = useCallback((open: boolean) => {
    setIsCreateOpen(open)
  }, [])

  const handleOpenEdit = useCallback((role: IRole) => {
    setEditingRole(role)
    setIsEditOpen(true)
  }, [])

  const handleCloseEdit = useCallback((open: boolean) => {
    setIsEditOpen(open)
    if (!open) {
      setEditingRole(null)
    }
  }, [])

  const handleCreateRole = useCallback(
    async (payload: { name: string; description: string; isDefault: boolean }) => {
      try {
        await createRoleMutation.mutateAsync({
          name: payload.name.trim().toLowerCase().replace(/\s+/g, "_"),
          description: payload.description.trim(),
          isDefault: payload.isDefault,
        })
        toast.success(t("security:accessLogs.roles.toasts.createSuccess"))
        setIsCreateOpen(false)
      } catch {
        toast.error(t("security:accessLogs.roles.toasts.createError"))
      }
    },
    [createRoleMutation, t],
  )

  const handleUpdateRole = useCallback(
    async (payload: { name: string; description: string; isDefault: boolean }) => {
      if (!editingRole) return
      try {
        await updateRoleMutation.mutateAsync({
          id: editingRole.id,
          data: {
            name: payload.name.trim().toLowerCase().replace(/\s+/g, "_"),
            description: payload.description.trim(),
            isDefault: payload.isDefault,
          },
        })
        toast.success(t("security:accessLogs.roles.toasts.updateSuccess"))
        setIsEditOpen(false)
        if (selectedRole?.id === editingRole.id) {
          setSelectedRole({
            ...selectedRole,
            name: payload.name,
            description: payload.description,
            isDefault: payload.isDefault,
          })
        }
      } catch {
        toast.error(t("security:accessLogs.roles.toasts.updateError"))
      }
    },
    [editingRole, selectedRole, updateRoleMutation, t],
  )

  const handleDeleteRole = useCallback(
    async (id: string) => {
      const confirmed = await confirm({
        title: t("security:accessLogs.roles.confirmDelete.title"),
        description: t("security:accessLogs.roles.confirmDelete.description"),
        confirmText: t("security:accessLogs.common.delete"),
        variant: "destructive",
      })
      if (!confirmed) {
        return
      }
      try {
        await deleteRoleMutation.mutateAsync(id)
        toast.success(t("security:accessLogs.roles.toasts.deleteSuccess"))
        if (selectedRole?.id === id) {
          setSelectedRole(null)
        }
      } catch {
        toast.error(t("security:accessLogs.roles.toasts.deleteError"))
      }
    },
    [confirm, deleteRoleMutation, selectedRole, t],
  )

  const roles = rolesData?.data ?? []
  const roleMembers = roleUsers?.data ?? []
  const totalDrawerPages = roleUsers?.meta.totalPages ?? 0

  return {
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
    isCreatePending: createRoleMutation.isPending,
    isUpdatePending: updateRoleMutation.isPending,
    handleOpenRoleDetail,
    handleCloseDrawer,
    handleOpenCreate,
    handleCloseCreate,
    handleOpenEdit,
    handleCloseEdit,
    handleCreateRole,
    handleUpdateRole,
    handleDeleteRole,
  }
}
