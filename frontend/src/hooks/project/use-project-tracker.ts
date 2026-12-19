import { i18n } from "@/i18n"
import { projectTrackerApi } from "@/lib/api/project-tracker.api"
import { toast } from "@/lib/toast"
import type {
  ICreateProjectTrackerDto,
  IUpdateProjectTrackerDto,
} from "@/types/project-tracker.types"
import { extractErrorMessage } from "@/utils/error-helper"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

/**
 * Hook to retrieve all trackers configured in a project.
 * @param projectId - Project ID.
 */
export function useProjectTrackers(projectId: string) {
  return useQuery({
    queryKey: ["projectTrackers", projectId],
    queryFn: () => projectTrackerApi.list(projectId),
    enabled: !!projectId,
  })
}

/**
 * Hook to create a project-scoped custom tracker.
 * @param projectId - Project ID.
 */
export function useCreateProjectTracker(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: ICreateProjectTrackerDto) => projectTrackerApi.create(projectId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projectTrackers", projectId] })
      toast.success(i18n.t("project:hooks.trackers.createSuccess"))
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err))
    },
  })
}

/**
 * Hook to update an existing project-scoped custom tracker.
 * @param projectId - Project ID.
 */
export function useUpdateProjectTracker(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: IUpdateProjectTrackerDto }) =>
      projectTrackerApi.update(projectId, id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projectTrackers", projectId] })
      void queryClient.invalidateQueries({ queryKey: ["project", projectId] })
      toast.success(i18n.t("project:hooks.trackers.updateSuccess"))
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err))
    },
  })
}

/**
 * Hook to delete or deactivate a project-scoped custom tracker.
 * @param projectId - Project ID.
 */
export function useDeleteProjectTracker(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => projectTrackerApi.delete(projectId, id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projectTrackers", projectId] })
      void queryClient.invalidateQueries({ queryKey: ["project", projectId] })
      toast.success(i18n.t("project:hooks.trackers.deleteSuccess"))
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err))
    },
  })
}
