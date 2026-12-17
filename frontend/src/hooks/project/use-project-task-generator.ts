import { i18n } from "@/i18n"
import { type IGeneratedTaskSuggestion, taskEstimateAiApi } from "@/lib/api/task-estimate-ai.api"
import { taskApi } from "@/lib/api/task.api"
import { toast } from "@/lib/toast"
import type { TaskPriority, TaskTracker } from "@/types/task.types"

import { useCallback, useEffect, useMemo, useState } from "react"

import { useQueryClient } from "@tanstack/react-query"

/** Editable AI task suggestion item tracked by selection state and list index. */
export interface IEditableTaskSuggestion extends IGeneratedTaskSuggestion {
  checked: boolean
  index: number
}

/** Options for the AI task generator modal state hook. */
export interface IUseProjectTaskGeneratorOptions {
  isOpen: boolean
  projectId: string
  onOpenChange: (open: boolean) => void
}

/**
 * Manages AI task generation, inline edits, selection toggling, and bulk task creation for `ProjectTaskGeneratorModal`.
 *
 * @param options - Dialog visibility flag, project ID, and open-change callback.
 * @returns Loading/creating states, editable suggestions, selected count, and event handlers.
 */
export function useProjectTaskGenerator({
  isOpen,
  projectId,
  onOpenChange,
}: IUseProjectTaskGeneratorOptions) {
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [suggestions, setSuggestions] = useState<IEditableTaskSuggestion[]>([])
  const queryClient = useQueryClient()

  const fetchSuggestions = useCallback(async () => {
    setLoading(true)
    try {
      const data = await taskEstimateAiApi.generateTasks(projectId)
      setSuggestions(
        data.map((task, idx) => ({
          ...task,
          checked: true,
          index: idx,
        })),
      )
    } catch {
      toast.error(i18n.t("project:hooks.ai.generateFailed"))
      onOpenChange(false)
    } finally {
      setLoading(false)
    }
  }, [projectId, onOpenChange])

  useEffect(() => {
    if (isOpen && projectId) {
      void fetchSuggestions()
    }
  }, [isOpen, projectId, fetchSuggestions])

  const handleToggleCheck = useCallback((index: number) => {
    setSuggestions((prev) =>
      prev.map((item) => (item.index === index ? { ...item, checked: !item.checked } : item)),
    )
  }, [])

  const handleFieldChange = useCallback(
    (index: number, field: keyof IGeneratedTaskSuggestion, value: string | number) => {
      setSuggestions((prev) =>
        prev.map((item) => (item.index === index ? { ...item, [field]: value } : item)),
      )
    },
    [],
  )

  const handleCreateTasks = useCallback(async () => {
    const selected = suggestions.filter((item) => item.checked)
    if (selected.length === 0) {
      toast.error(i18n.t("project:hooks.ai.selectAtLeastOneTask"))
      return
    }

    setCreating(true)
    try {
      for (const item of selected) {
        await taskApi.create({
          projectId,
          title: item.title,
          description: item.description,
          tracker: item.tracker as TaskTracker,
          priority: item.priority as TaskPriority,
          estimatedTime: item.estimatedTime,
        })
      }

      toast.success(i18n.t("project:hooks.ai.createTasksSuccess", { count: selected.length }))
      void queryClient.invalidateQueries({ queryKey: ["tasks"] })
      onOpenChange(false)
    } catch {
      toast.error(i18n.t("project:hooks.ai.createTasksError"))
    } finally {
      setCreating(false)
    }
  }, [onOpenChange, projectId, queryClient, suggestions])

  const selectedCount = useMemo(
    () => suggestions.filter((item) => item.checked).length,
    [suggestions],
  )

  return {
    loading,
    creating,
    suggestions,
    selectedCount,
    handleToggleCheck,
    handleFieldChange,
    handleCreateTasks,
  }
}
