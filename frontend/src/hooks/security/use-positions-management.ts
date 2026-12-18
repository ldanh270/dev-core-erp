import { useConfirm } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"
import {
  useCreatePosition,
  useDeletePosition,
  usePositions,
  useUpdatePosition,
} from "@/hooks/use-position-query"
import { i18n } from "@/i18n"
import type { IPosition } from "@/lib/api/position.api"
import { toast } from "@/lib/toast"

import { useCallback, useState } from "react"

/**
 * Mapping of tracker keys to reactive localized labels.
 */
export const TRACKER_LABELS: Record<string, string> = {
  get feature(): string {
    return i18n.t("security:accessLogs.positions.trackers.feature")
  },
  get bug(): string {
    return i18n.t("security:accessLogs.positions.trackers.bug")
  },
  get support(): string {
    return i18n.t("security:accessLogs.positions.trackers.support")
  },
  get task(): string {
    return i18n.t("security:accessLogs.positions.trackers.task")
  },
  get meeting(): string {
    return i18n.t("security:accessLogs.positions.trackers.meeting")
  },
  get test(): string {
    return i18n.t("security:accessLogs.positions.trackers.test")
  },
  get subtask(): string {
    return i18n.t("security:accessLogs.positions.trackers.subtask")
  },
  get management(): string {
    return i18n.t("security:accessLogs.positions.trackers.management")
  },
}

/**
 * Custom hook managing position CRUD operations, tracker selections, and modal state.
 */
export function usePositionsManagement() {
  const { t } = useLocale()
  const confirm = useConfirm()
  const { data: positions = [], isLoading, refetch } = usePositions()
  const createMutation = useCreatePosition()
  const updateMutation = useUpdatePosition()
  const deleteMutation = useDeletePosition()

  const [isOpen, setIsOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [code, setCode] = useState("")
  const [description, setDescription] = useState("")
  const [allowedTrackers, setAllowedTrackers] = useState<string[]>([])

  const handleOpenCreate = useCallback(() => {
    setEditingId(null)
    setName("")
    setCode("")
    setDescription("")
    setAllowedTrackers([])
    setIsOpen(true)
  }, [])

  const handleOpenEdit = useCallback((pos: IPosition) => {
    setEditingId(pos.id)
    setName(pos.name)
    setCode(pos.code)
    setDescription(pos.description || "")
    setAllowedTrackers(pos.allowedTaskTrackers || [])
    setIsOpen(true)
  }, [])

  const handleToggleTracker = useCallback((tracker: string) => {
    setAllowedTrackers((prev) =>
      prev.includes(tracker) ? prev.filter((item) => item !== tracker) : [...prev, tracker],
    )
  }, [])

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!name.trim() || !code.trim()) {
        toast.error(t("security:accessLogs.positions.toasts.missingNameOrCode"))
        return
      }

      const payload = {
        name: name.trim(),
        code: code.trim().toLowerCase().replace(/\s+/g, "_"),
        description: description.trim() || undefined,
        allowedTaskTrackers: allowedTrackers,
        allowedApplicationTypes: [],
      }

      try {
        if (editingId) {
          await updateMutation.mutateAsync({ id: editingId, data: payload })
          toast.success(t("security:accessLogs.positions.toasts.updateSuccess"))
        } else {
          await createMutation.mutateAsync(payload)
          toast.success(t("security:accessLogs.positions.toasts.createSuccess"))
        }
        setIsOpen(false)
        refetch()
      } catch (error: unknown) {
        const err = error as { response?: { data?: { error?: { message?: string } } } }
        const msg =
          err.response?.data?.error?.message || t("security:accessLogs.common.genericError")
        toast.error(msg)
      }
    },
    [
      name,
      code,
      description,
      allowedTrackers,
      editingId,
      updateMutation,
      createMutation,
      refetch,
      t,
    ],
  )

  const handleDelete = useCallback(
    async (id: string) => {
      const confirmed = await confirm({
        title: t("security:accessLogs.positions.confirmDelete.title"),
        description: t("security:accessLogs.positions.confirmDelete.description"),
        confirmText: t("security:accessLogs.common.delete"),
        variant: "destructive",
      })
      if (!confirmed) return
      try {
        await deleteMutation.mutateAsync(id)
        toast.success(t("security:accessLogs.positions.toasts.deleteSuccess"))
        refetch()
      } catch {
        toast.error(t("security:accessLogs.positions.toasts.deleteError"))
      }
    },
    [confirm, deleteMutation, refetch, t],
  )

  return {
    positions,
    isLoading,
    isOpen,
    setIsOpen,
    editingId,
    name,
    setName,
    code,
    setCode,
    description,
    setDescription,
    allowedTrackers,
    handleOpenCreate,
    handleOpenEdit,
    handleToggleTracker,
    handleSubmit,
    handleDelete,
  }
}
