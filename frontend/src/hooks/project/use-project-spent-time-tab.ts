import { usePrompt } from "@/components/common"
import { SPENT_TIME_STATUS } from "@/config/entities/project.config"
import {
  SPENT_TIME_FILTER,
  SPENT_TIME_UI,
  type SpentTimeFilterValue,
  buildSpentTimeFilterOptions,
} from "@/config/rules/spent-time.config"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { i18n } from "@/i18n"
import { taskApi } from "@/lib/api/task.api"
import { toast } from "@/lib/toast"
import type { ISpentTime } from "@/types/spent-time.types"
import { extractErrorMessage } from "@/utils/error-helper"

import { useCallback, useMemo, useState } from "react"

import { useMutation, useQueryClient } from "@tanstack/react-query"

/** Options for the project spent-time approval queue hook. */
export interface IUseProjectSpentTimeTabOptions {
  projectId: string
  spentTimes: ISpentTime[] | undefined
  isLeader: boolean
}

/**
 * Manages status filtering, approval permissions, and approve/reject mutations for `ProjectSpentTimeTab`.
 *
 * @param options - Project ID, raw spent-time entries, and leader flag.
 * @returns Filtered entries, filter options, permission flags, and mutation handlers.
 */
export function useProjectSpentTimeTab({
  projectId,
  spentTimes,
  isLeader,
}: IUseProjectSpentTimeTabOptions) {
  const queryClient = useQueryClient()
  const prompt = usePrompt()
  const [statusFilter, setStatusFilter] = useState<SpentTimeFilterValue>(SPENT_TIME_FILTER.ALL)

  const { locale } = useLocale()
  const { hasAnyPermission } = usePermission()
  const canApprove = isLeader || hasAnyPermission(["project.update", "project.task.approve"])

  const filteredLogs = useMemo(() => {
    const list = spentTimes ?? []
    if (statusFilter === SPENT_TIME_FILTER.ALL) return list
    return list.filter((st) => st.status === statusFilter)
  }, [spentTimes, statusFilter])

  const pendingIds = useMemo(
    () =>
      (spentTimes ?? []).filter((st) => st.status === SPENT_TIME_STATUS.PENDING).map((st) => st.id),
    [spentTimes],
  )

  const filterOptions = useMemo(() => buildSpentTimeFilterOptions(locale), [locale])

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["spentTimes", "project", projectId] })
  }, [projectId, queryClient])

  const approveMutation = useMutation({
    mutationFn: (id: string) => taskApi.approveSpentTime(id),
    onSuccess: () => {
      invalidate()
      toast.success(SPENT_TIME_UI.TOAST_APPROVED)
    },
    onError: (err: unknown) => toast.error(extractErrorMessage(err)),
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      taskApi.rejectSpentTime(id, reason),
    onSuccess: () => {
      invalidate()
      toast.success(SPENT_TIME_UI.TOAST_REJECTED)
    },
    onError: (err: unknown) => toast.error(extractErrorMessage(err)),
  })

  const bulkApproveMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => taskApi.approveSpentTime(id)))
    },
    onSuccess: () => {
      invalidate()
      toast.success(SPENT_TIME_UI.TOAST_BULK_APPROVED)
    },
    onError: (err: unknown) => toast.error(extractErrorMessage(err)),
  })

  const handleApprove = useCallback(
    (id: string) => {
      approveMutation.mutate(id)
    },
    [approveMutation],
  )

  const handleReject = useCallback(
    async (id: string) => {
      const reason = await prompt({
        title: SPENT_TIME_UI.REJECT_ACTION_TITLE,
        description: SPENT_TIME_UI.REJECT_REASON_PROMPT,
        placeholder: i18n.t("project:hooks.spentTime.rejectPlaceholder"),
        confirmText: i18n.t("project:hooks.spentTime.rejectConfirm"),
        variant: "destructive",
        multiline: true,
        required: true,
      })
      if (reason) {
        rejectMutation.mutate({ id, reason })
      }
    },
    [prompt, rejectMutation],
  )

  const handleBulkApprove = useCallback(() => {
    bulkApproveMutation.mutate(pendingIds)
  }, [bulkApproveMutation, pendingIds])

  return {
    statusFilter,
    setStatusFilter,
    canApprove,
    filteredLogs,
    pendingIds,
    filterOptions,
    isApproving: approveMutation.isPending,
    isRejecting: rejectMutation.isPending,
    isBulkApproving: bulkApproveMutation.isPending,
    handleApprove,
    handleReject,
    handleBulkApprove,
  }
}
