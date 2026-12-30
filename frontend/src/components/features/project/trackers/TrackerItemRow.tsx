import type { IProjectTracker } from "@/types/project-tracker.types"

import { CheckSquare, Edit2, Square, Trash2 } from "lucide-react"

/** Props contract for `TrackerItemRow`. */
export interface ITrackerItemRowProps {
  tracker: IProjectTracker
  isChecked: boolean
  isEditing: boolean
  editingTrackerName: string
  onEditingNameChange: (name: string) => void
  onToggle: () => void
  onStartEdit: () => void
  onSaveRename: () => void
  onCancelEdit: () => void
  onDelete: () => void
}

/**
 * Renders a single selectable tracker item with hover rename and delete actions
 * plus an inline text editor when active.
 *
 * @param props - Tracker entity, selection/edit state, and row action callbacks (`ITrackerItemRowProps`).
 */
export function TrackerItemRow({
  tracker,
  isChecked,
  isEditing,
  editingTrackerName,
  onEditingNameChange,
  onToggle,
  onStartEdit,
  onSaveRename,
  onCancelEdit,
  onDelete,
}: ITrackerItemRowProps) {
  return (
    <div className="group flex items-center justify-between gap-1 p-1 hover:bg-muted/30 rounded-lg">
      <button
        type="button"
        onClick={onToggle}
        className={`flex items-center gap-2 p-1 flex-1 rounded-lg text-left transition-all duration-200 cursor-pointer ${
          isChecked ? "text-primary" : "text-foreground"
        }`}
      >
        {isChecked ? (
          <CheckSquare className="size-3.5 shrink-0 text-primary fill-primary/10" />
        ) : (
          <Square className="size-3.5 shrink-0 text-muted-foreground" />
        )}
        {isEditing ? (
          <input
            type="text"
            value={editingTrackerName}
            onChange={(e) => {
              onEditingNameChange(e.target.value)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onSaveRename()
              } else if (e.key === "Escape") {
                onCancelEdit()
              }
            }}
            onBlur={onSaveRename}
            className="h-6 text-xs border border-border rounded px-1.5 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary w-full"
            autoFocus
            onClick={(e) => {
              e.stopPropagation()
            }}
          />
        ) : (
          <span className="text-xs/tight font-semibold line-clamp-1">{tracker.name}</span>
        )}
      </button>

      {!isEditing && (
        <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onStartEdit()
            }}
            className="p-1 hover:text-primary text-muted-foreground rounded-full cursor-pointer"
          >
            <Edit2 className="size-3" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            className="p-1 hover:text-destructive text-muted-foreground rounded-full cursor-pointer"
          >
            <Trash2 className="size-3" />
          </button>
        </div>
      )}
    </div>
  )
}
