import { useConfirm } from "@/components/common"
import {
  useCreateProjectTracker,
  useDeleteProjectTracker,
  useUpdateProjectTracker,
} from "@/hooks/project/use-project-tracker"
import { useLocale } from "@/hooks/use-locale"
import type { IProjectTracker } from "@/types/project-tracker.types"

import { useState } from "react"

/** Input options for `useProjectTrackersDropdown`. */
export interface IUseProjectTrackersDropdownOptions {
  projectId: string
  trackers: IProjectTracker[]
  selectedTrackers: string[]
  onApplyTrackers: (trackers: string[]) => void
  tempTrackers: string[]
  setTempTrackers: React.Dispatch<React.SetStateAction<string[]>>
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Manages CRUD mutations, inline rename state, and selection toggles for the
 * project trackers dropdown filter and configuration popover.
 *
 * @param options - Project identity, available/selected tracker codes, and popover open controls.
 * @returns Translation helper, display summary label, inline edit/create state, and event handlers.
 */
export function useProjectTrackersDropdown({
  projectId,
  trackers,
  selectedTrackers,
  onApplyTrackers,
  tempTrackers,
  setTempTrackers,
  isOpen,
  onOpenChange,
}: IUseProjectTrackersDropdownOptions) {
  const { t } = useLocale()
  const confirm = useConfirm()
  const createTrackerMutation = useCreateProjectTracker(projectId)
  const updateTrackerMutation = useUpdateProjectTracker(projectId)
  const deleteTrackerMutation = useDeleteProjectTracker(projectId)

  const [editingTrackerId, setEditingTrackerId] = useState("")
  const [editingTrackerName, setEditingTrackerName] = useState("")
  const [newTrackerName, setNewTrackerName] = useState("")

  const summaryLabel =
    selectedTrackers.length === trackers.length
      ? t("project:tasksKanban.trackersDropdown.allowAll")
      : selectedTrackers.length === 0
        ? t("project:tasksKanban.trackersDropdown.selectAtLeastOne")
        : selectedTrackers
            .map((code) => trackers.find((tr) => tr.code === code)?.name || code)
            .join(", ")

  const handleToggleOpen = () => {
    setTempTrackers(selectedTrackers)
    onOpenChange(!isOpen)
  }

  const handleClose = () => {
    onOpenChange(false)
  }

  const handleSelectAll = () => {
    setTempTrackers(trackers.map((tr) => tr.code))
  }

  const handleClearAll = () => {
    setTempTrackers([])
  }

  const handleApply = () => {
    onApplyTrackers(tempTrackers)
    onOpenChange(false)
  }

  const handleToggleTracker = (code: string) => {
    setTempTrackers((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code],
    )
  }

  const handleStartEdit = (tracker: IProjectTracker) => {
    setEditingTrackerId(tracker.id)
    setEditingTrackerName(tracker.name)
  }

  const handleCancelEdit = () => {
    setEditingTrackerId("")
  }

  const handleCreateTracker = () => {
    if (!newTrackerName.trim()) return
    createTrackerMutation.mutate(
      { name: newTrackerName.trim() },
      {
        onSuccess: (newTracker) => {
          setNewTrackerName("")
          setTempTrackers((prev) => [...prev, newTracker.code])
          onApplyTrackers([...selectedTrackers, newTracker.code])
        },
      },
    )
  }

  const handleSaveRename = (id: string) => {
    if (!editingTrackerName.trim()) {
      setEditingTrackerId("")
      return
    }
    const oldTracker = trackers.find((tracker) => tracker.id === id)
    updateTrackerMutation.mutate(
      { id, data: { name: editingTrackerName.trim() } },
      {
        onSuccess: (updatedTracker) => {
          setEditingTrackerId("")
          if (oldTracker) {
            setTempTrackers((prev) =>
              prev.map((code) => (code === oldTracker.code ? updatedTracker.code : code)),
            )
            onApplyTrackers(
              selectedTrackers.map((code) =>
                code === oldTracker.code ? updatedTracker.code : code,
              ),
            )
          }
        },
      },
    )
  }

  const handleDeleteTracker = async (id: string, code: string) => {
    const confirmed = await confirm({
      title: t("project:tasksKanban.trackersDropdown.deleteTitle"),
      description: t("project:tasksKanban.trackersDropdown.deleteConfirm"),
      confirmText: t("common:actions.delete"),
      variant: "destructive",
    })
    if (confirmed) {
      deleteTrackerMutation.mutate(id, {
        onSuccess: () => {
          setTempTrackers((prev) => prev.filter((item) => item !== code))
          onApplyTrackers(selectedTrackers.filter((item) => item !== code))
        },
      })
    }
  }

  return {
    t,
    summaryLabel,
    editingTrackerId,
    editingTrackerName,
    setEditingTrackerName,
    newTrackerName,
    setNewTrackerName,
    isCreating: createTrackerMutation.isPending,
    handleToggleOpen,
    handleClose,
    handleSelectAll,
    handleClearAll,
    handleApply,
    handleToggleTracker,
    handleStartEdit,
    handleCancelEdit,
    handleCreateTracker,
    handleSaveRename,
    handleDeleteTracker,
  }
}
