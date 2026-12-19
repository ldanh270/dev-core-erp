import { i18n } from "@/i18n"
import { projectRoleApi } from "@/lib/api/project-role.api"
import { toast } from "@/lib/toast"
import type { ICreateProjectRoleDto, IUpdateProjectRoleDto } from "@/types/project-role.types"
import { extractErrorMessage } from "@/utils/error-helper"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

/**
 * Hook to retrieve all roles in a project.
 * @param projectId - Project ID.
 */
export function useProjectRoles(projectId: string) {
  return useQuery({
    queryKey: ["projectRoles", projectId],
    queryFn: () => projectRoleApi.list(projectId),
    enabled: !!projectId,
  })
}

/**
 * Hook to create a project-scoped custom role.
 * @param projectId - Project ID.
 */
export function useCreateProjectRole(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: ICreateProjectRoleDto) => projectRoleApi.create(projectId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projectRoles", projectId] })
      toast.success(i18n.t("project:hooks.roles.createSuccess"))
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err))
    },
  })
}

/**
 * Hook to update a project-scoped custom role.
 * @param projectId - Project ID.
 */
export function useUpdateProjectRole(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: IUpdateProjectRoleDto }) =>
      projectRoleApi.update(projectId, id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projectRoles", projectId] })
      void queryClient.invalidateQueries({ queryKey: ["projectMembers", projectId] })
      toast.success(i18n.t("project:hooks.roles.updateSuccess"))
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err))
    },
  })
}

/**
 * Hook to delete a project-scoped custom role.
 * @param projectId - Project ID.
 */
export function useDeleteProjectRole(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => projectRoleApi.delete(projectId, id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projectRoles", projectId] })
      void queryClient.invalidateQueries({ queryKey: ["projectMembers", projectId] })
      toast.success(i18n.t("project:hooks.roles.deleteSuccess"))
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err))
    },
  })
}
