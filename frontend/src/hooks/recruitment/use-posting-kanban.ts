import { DEFAULT_KANBAN_COLOR, KANBAN_PALETTE_COLORS } from "@/config/entities/project.config"
import { useLocale } from "@/hooks/use-locale"
import { applicationApi, jobPostingApi } from "@/lib/api/recruitment.api"
import { toast } from "@/lib/toast"
import type { IKanbanApplication, IRecruitmentPipelineStage } from "@/types/recruitment.types"
import { extractErrorMessage } from "@/utils/error-helper"

import { useState } from "react"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { useRecruitmentKanbanDnd } from "./use-recruitment-kanban-dnd"

const colors = KANBAN_PALETTE_COLORS
export { colors as POSTING_STAGE_COLORS }

/**
 * Encapsulates query orchestration, mutation lifecycle, and dialog state
 * for Job Posting-level Kanban boards.
 */
export function usePostingKanban(postingId: string, canManageStages: boolean) {
  const { t } = useLocale()
  const queryClient = useQueryClient()
  const [isAddColumnOpen, setIsAddColumnOpen] = useState(false)
  const [isEditColumnOpen, setIsEditColumnOpen] = useState(false)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [columnName, setColumnName] = useState("")
  const [columnColor, setColumnColor] = useState<string>(DEFAULT_KANBAN_COLOR)
  const [columnIsCompleted, setColumnIsCompleted] = useState(false)
  const [columnIsDefault, setColumnIsDefault] = useState(false)
  const [selectedColumn, setSelectedColumn] = useState<IRecruitmentPipelineStage | null>(null)
  const [fallbackColumnId, setFallbackColumnId] = useState("")

  const stagesKey = ["recruitment", "posting-stages", postingId] as const
  const applicationsKey = ["recruitment", "posting-kanban", postingId] as const

  const stagesQuery = useQuery({
    queryKey: stagesKey,
    queryFn: () => jobPostingApi.stages(postingId),
    enabled: Boolean(postingId),
  })

  const applicationsQuery = useQuery({
    queryKey: applicationsKey,
    queryFn: () => applicationApi.listKanban({ postingId, pageSize: 1000 }),
    enabled: Boolean(postingId),
  })

  const { data: statuses = [], isLoading: isLoadingStatuses } = stagesQuery
  const { data: applicationResult, isLoading: isLoadingTasks } = applicationsQuery
  const tasks = (applicationResult?.data ?? []) as IKanbanApplication[]

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: stagesKey })
    void queryClient.invalidateQueries({ queryKey: applicationsKey })
    void queryClient.invalidateQueries({ queryKey: ["recruitment", "applications"] })
  }

  const resetForm = () => {
    setColumnName("")
    setColumnColor(DEFAULT_KANBAN_COLOR)
    setColumnIsCompleted(false)
    setColumnIsDefault(false)
    setSelectedColumn(null)
    setFallbackColumnId("")
  }

  const createStatusMutation = useMutation({
    mutationFn: () =>
      jobPostingApi.createStage(postingId, {
        name: columnName.trim(),
        color: columnColor,
        isCompleted: columnIsCompleted,
        isDefault: columnIsDefault,
      }),
    onSuccess: () => {
      refresh()
      toast.success(t("recruitment:candidatesKanban.kanban.toasts.stageCreated"))
      setIsAddColumnOpen(false)
      resetForm()
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  })

  const updateStatusMutation = useMutation({
    mutationFn: () =>
      selectedColumn
        ? jobPostingApi.updateStage(postingId, selectedColumn.id, {
            name: columnName.trim(),
            color: columnColor,
            isCompleted: columnIsCompleted,
            isDefault: columnIsDefault,
          })
        : Promise.reject(new Error("No column selected")),
    onSuccess: () => {
      refresh()
      toast.success(t("recruitment:candidatesKanban.kanban.toasts.stageUpdated"))
      setIsEditColumnOpen(false)
      resetForm()
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  })

  const deleteStatusMutation = useMutation({
    mutationFn: () =>
      selectedColumn
        ? jobPostingApi.deleteStage(postingId, selectedColumn.id, fallbackColumnId)
        : Promise.reject(new Error("No column selected")),
    onSuccess: () => {
      refresh()
      toast.success(t("recruitment:candidatesKanban.kanban.toasts.stageDeleted"))
      setIsDeleteConfirmOpen(false)
      resetForm()
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  })

  const moveTaskMutation = useMutation({
    mutationFn: ({ taskId, statusId }: { taskId: string; statusId: string }) =>
      jobPostingApi.moveApplicationStage(postingId, taskId, statusId),
    onMutate: async ({ taskId, statusId }) => {
      await queryClient.cancelQueries({ queryKey: applicationsKey })
      const previousData = queryClient.getQueryData<typeof applicationResult>(applicationsKey)
      queryClient.setQueryData<typeof applicationResult>(applicationsKey, (old) =>
        old
          ? {
              ...old,
              data: old.data.map((task) =>
                task.id === taskId
                  ? {
                      ...task,
                      pipelineStage:
                        statuses.find((stage) => stage.id === statusId) ?? task.pipelineStage,
                    }
                  : task,
              ),
            }
          : old,
      )
      return { previousData }
    },
    onError: (error, _variables, context) => {
      if (context?.previousData) queryClient.setQueryData(applicationsKey, context.previousData)
      toast.error(extractErrorMessage(error))
    },
    onSuccess: () => toast.success(t("recruitment:candidatesKanban.kanban.toasts.candidateMoved")),
    onSettled: refresh,
  })

  const handleReorderColumns = async (sourceId: string, targetId: string) => {
    const sourceIndex = statuses.findIndex((stage) => stage.id === sourceId)
    const targetIndex = statuses.findIndex((stage) => stage.id === targetId)
    if (sourceIndex < 0 || targetIndex < 0) return
    const ordered = [...statuses]
    const [removed] = ordered.splice(sourceIndex, 1)
    ordered.splice(targetIndex, 0, removed)
    const updated = ordered.map((stage, position) => ({ ...stage, position }))
    const previous = queryClient.getQueryData<IRecruitmentPipelineStage[]>(stagesKey)
    queryClient.setQueryData(stagesKey, updated)
    try {
      await jobPostingApi.reorderStages(
        postingId,
        updated.map((stage) => stage.id),
      )
      toast.success(t("recruitment:candidatesKanban.kanban.toasts.columnsReordered"))
    } catch (error) {
      if (previous) queryClient.setQueryData(stagesKey, previous)
      toast.error(extractErrorMessage(error))
    } finally {
      void queryClient.invalidateQueries({ queryKey: stagesKey })
    }
  }

  const dnd = useRecruitmentKanbanDnd({
    tasks,
    canManageStages,
    onMoveTask: (taskId, statusId) => moveTaskMutation.mutate({ taskId, statusId }),
    onReorderColumns: (sourceId, targetId) => void handleReorderColumns(sourceId, targetId),
  })

  return {
    canManageStages,
    statuses,
    tasks,
    isLoadingStatuses,
    isLoadingTasks,
    isError: stagesQuery.isError || applicationsQuery.isError,
    refetch: () => {
      void stagesQuery.refetch()
      void applicationsQuery.refetch()
    },
    isAddColumnOpen,
    setIsAddColumnOpen,
    isEditColumnOpen,
    setIsEditColumnOpen,
    isDeleteConfirmOpen,
    setIsDeleteConfirmOpen,
    columnName,
    setColumnName,
    columnColor,
    setColumnColor,
    columnIsCompleted,
    setColumnIsCompleted,
    columnIsDefault,
    setColumnIsDefault,
    selectedColumn,
    setSelectedColumn,
    fallbackColumnId,
    setFallbackColumnId,
    createStatusMutation,
    updateStatusMutation,
    deleteStatusMutation,
    moveTaskMutation,
    resetForm,
    handleReorderColumns,
    ...dnd,
  }
}
