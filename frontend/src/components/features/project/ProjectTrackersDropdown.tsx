import { TrackerCreateSection } from "@/components/features/project/trackers/TrackerCreateSection"
import { TrackerItemRow } from "@/components/features/project/trackers/TrackerItemRow"
import { Label } from "@/components/ui/label"
import { useProjectTrackersDropdown } from "@/hooks/project/use-project-trackers-dropdown"
import type { IProjectTracker } from "@/types/project-tracker.types"

import { Check, ChevronDown, X } from "lucide-react"

/** Props contract for `ProjectTrackersDropdown`. */
export interface IProjectTrackersDropdownProps {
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
 * Renders the multi-select project trackers dropdown with inline create, rename,
 * and delete controls. UI only; mutations and selection logic live in `useProjectTrackersDropdown`.
 *
 * @param props - Project ID, tracker catalog, selection buffers, and open-state handlers (`IProjectTrackersDropdownProps`).
 */
export function ProjectTrackersDropdown(props: IProjectTrackersDropdownProps) {
  const { trackers, tempTrackers, isOpen } = props
  const {
    t,
    summaryLabel,
    editingTrackerId,
    editingTrackerName,
    setEditingTrackerName,
    newTrackerName,
    setNewTrackerName,
    isCreating,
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
  } = useProjectTrackersDropdown(props)

  return (
    <div className="space-y-1.5 relative">
      <Label className="text-xs font-semibold text-muted-foreground">
        {t("project:tasksKanban.trackersDropdown.label")}
      </Label>
      <p className="text-[10px] text-muted-foreground mt-0.5 mb-2">
        {t("project:tasksKanban.trackersDropdown.helper")}
      </p>

      {isOpen && <div className="fixed inset-0 z-40" onClick={handleClose} />}

      <div className="relative w-full">
        <button
          type="button"
          onClick={handleToggleOpen}
          className="w-full h-10 border border-border rounded-full px-4 bg-background flex items-center justify-between text-xs font-semibold cursor-pointer hover:bg-muted/30 text-foreground"
        >
          <span className="truncate">{summaryLabel}</span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground ml-1" />
        </button>

        {isOpen && (
          <div className="absolute left-0 mt-1 w-full bg-popover border border-border rounded-xl p-3 shadow-lg z-50 space-y-2">
            <div className="flex items-center justify-between border-b border-border pb-1.5 mb-1.5">
              <span className="text-[10px] font-bold text-muted-foreground">
                {t("project:tasksKanban.trackersDropdown.menuHeader")}
              </span>
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5 mr-1 border-r border-border pr-2">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="text-[9px] font-extrabold text-primary hover:underline cursor-pointer"
                  >
                    {t("project:tasksKanban.trackersDropdown.selectAll")}
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-[9px] font-extrabold text-muted-foreground hover:text-destructive hover:underline cursor-pointer"
                  >
                    {t("project:tasksKanban.trackersDropdown.clearAll")}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleApply}
                  className="size-5 rounded-full bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center cursor-pointer transition-colors"
                  title={t("common:actions.save")}
                >
                  <Check className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="size-5 rounded-full bg-muted hover:bg-muted-hover text-muted-foreground flex items-center justify-center cursor-pointer transition-colors"
                  title={t("project:tasksKanban.common.cancel")}
                >
                  <X className="size-3" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1.5 max-h-60 overflow-y-auto pr-1">
              {trackers.map((tracker) => (
                <TrackerItemRow
                  key={tracker.id}
                  tracker={tracker}
                  isChecked={tempTrackers.includes(tracker.code)}
                  isEditing={editingTrackerId === tracker.id}
                  editingTrackerName={editingTrackerName}
                  onEditingNameChange={setEditingTrackerName}
                  onToggle={() => {
                    handleToggleTracker(tracker.code)
                  }}
                  onStartEdit={() => {
                    handleStartEdit(tracker)
                  }}
                  onSaveRename={() => {
                    handleSaveRename(tracker.id)
                  }}
                  onCancelEdit={handleCancelEdit}
                  onDelete={() => {
                    void handleDeleteTracker(tracker.id, tracker.code)
                  }}
                />
              ))}
            </div>

            <TrackerCreateSection
              placeholder={t("project:tasksKanban.trackersDropdown.addPlaceholder")}
              newTrackerName={newTrackerName}
              onNameChange={setNewTrackerName}
              onCreate={handleCreateTracker}
              isCreating={isCreating}
            />
          </div>
        )}
      </div>
    </div>
  )
}
