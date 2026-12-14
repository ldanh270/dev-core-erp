import type { IProjectTaskStatus } from "@/types/project-task-status.types"

import { KanbanCreateColumnDialog } from "./KanbanCreateColumnDialog"
import { KanbanDeleteColumnDialog } from "./KanbanDeleteColumnDialog"
import { KanbanEditColumnDialog } from "./KanbanEditColumnDialog"

export interface IProjectKanbanDialogsProps {
  isAddColumnOpen: boolean
  setIsAddColumnOpen: (open: boolean) => void
  isEditColumnOpen: boolean
  setIsEditColumnOpen: (open: boolean) => void
  isDeleteConfirmOpen: boolean
  setIsDeleteConfirmOpen: (open: boolean) => void
  columnName: string
  setColumnName: (name: string) => void
  columnColor: string
  setColumnColor: (color: string) => void
  columnIsCompleted: boolean
  setColumnIsCompleted: (isCompleted: boolean) => void
  columnIsDefault: boolean
  setColumnIsDefault: (isDefault: boolean) => void
  selectedColumn: IProjectTaskStatus | null
  fallbackColumnId: string
  setFallbackColumnId: (id: string) => void
  statuses: IProjectTaskStatus[]
  handleCreateColumn: (e: React.FormEvent) => void
  handleUpdateColumn: (e: React.FormEvent) => void
  handleDeleteColumn: () => void
  isCreating: boolean
  isUpdating: boolean
  isDeleting: boolean
}

/** Container managing modal dialogs for Kanban column lifecycle operations. */
export function ProjectKanbanDialogs({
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
  fallbackColumnId,
  setFallbackColumnId,
  statuses,
  handleCreateColumn,
  handleUpdateColumn,
  handleDeleteColumn,
  isCreating,
  isUpdating,
  isDeleting,
}: IProjectKanbanDialogsProps) {
  return (
    <>
      <KanbanCreateColumnDialog
        isOpen={isAddColumnOpen}
        onOpenChange={setIsAddColumnOpen}
        columnName={columnName}
        setColumnName={setColumnName}
        columnColor={columnColor}
        setColumnColor={setColumnColor}
        columnIsCompleted={columnIsCompleted}
        setColumnIsCompleted={setColumnIsCompleted}
        columnIsDefault={columnIsDefault}
        setColumnIsDefault={setColumnIsDefault}
        onSubmit={handleCreateColumn}
        isCreating={isCreating}
      />

      <KanbanEditColumnDialog
        isOpen={isEditColumnOpen}
        onOpenChange={setIsEditColumnOpen}
        columnName={columnName}
        setColumnName={setColumnName}
        columnColor={columnColor}
        setColumnColor={setColumnColor}
        columnIsCompleted={columnIsCompleted}
        setColumnIsCompleted={setColumnIsCompleted}
        columnIsDefault={columnIsDefault}
        setColumnIsDefault={setColumnIsDefault}
        selectedColumn={selectedColumn}
        onSubmit={handleUpdateColumn}
        isUpdating={isUpdating}
      />

      <KanbanDeleteColumnDialog
        isOpen={isDeleteConfirmOpen}
        onOpenChange={setIsDeleteConfirmOpen}
        selectedColumn={selectedColumn}
        statuses={statuses}
        fallbackColumnId={fallbackColumnId}
        setFallbackColumnId={setFallbackColumnId}
        onConfirmDelete={handleDeleteColumn}
        isDeleting={isDeleting}
      />
    </>
  )
}
