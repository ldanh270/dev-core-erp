import { i18n } from "@/i18n"
import { type ITaskEstimateAiSuggestion, taskEstimateAiApi } from "@/lib/api/task-estimate-ai.api"
import { toast } from "@/lib/toast"

import { useCallback, useEffect, useState } from "react"

/** Options for the AI assignee recommendation modal state hook. */
export interface IUseTaskAssigneeAiModalOptions {
  isOpen: boolean
  taskId: string
  onAssign: (employeeId: string) => void
  onOpenChange: (open: boolean) => void
}

/**
 * Manages AI assignee suggestion loading and selection behavior for `TaskAssigneeAiModal`.
 *
 * @param options - Modal open state, target task ID, and assignment callbacks.
 * @returns Loading state, ranked suggestions list, and selection handler.
 */
export function useTaskAssigneeAiModal({
  isOpen,
  taskId,
  onAssign,
  onOpenChange,
}: IUseTaskAssigneeAiModalOptions) {
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<ITaskEstimateAiSuggestion[]>([])

  const fetchSuggestions = useCallback(async () => {
    if (!taskId) return
    setLoading(true)
    try {
      const data = await taskEstimateAiApi.getSuggestions(taskId)
      setSuggestions(data)
    } catch {
      toast.error(i18n.t("project:hooks.ai.assigneeSuggestionsFailed"))
    } finally {
      setLoading(false)
    }
  }, [taskId])

  useEffect(() => {
    if (isOpen && taskId) {
      void fetchSuggestions()
    }
  }, [isOpen, taskId, fetchSuggestions])

  const handleSelectSuggestion = useCallback(
    (employeeId: string) => {
      onAssign(employeeId)
      onOpenChange(false)
    },
    [onAssign, onOpenChange],
  )

  return {
    loading,
    suggestions,
    handleSelectSuggestion,
  }
}
