import { ApplicationDetailPanel } from "@/components/features/recruitment/ApplicationDetailPanel"
import { DeleteColumnDialog } from "@/components/features/recruitment/DeleteColumnDialog"
import { StageDialog } from "@/components/features/recruitment/StageDialog"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentPipelineStage } from "@/types/recruitment.types"

interface IKanbanDialogsProps {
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
  setColumnIsCompleted: (completed: boolean) => void
  columnIsDefault: boolean
  setColumnIsDefault: (isDefault: boolean) => void
  selectedColumn: IRecruitmentPipelineStage | null
  fallbackColumnId: string
  setFallbackColumnId: (id: string) => void
  statuses: IRecruitmentPipelineStage[]
  selectedApplicationId: string | null
  setSelectedApplicationId: (id: string | null) => void
  onCreateStatus: () => void
  onUpdateStatus: () => void
  onDeleteStatus: () => void
  isCreating: boolean
  isUpdating: boolean
  isDeleting: boolean
}

/**
 * Encapsulates modal dialogs for adding/editing Kanban stages,
 * deleting stages with fallback reassignment, and slide-over application detail view.
 */
export function KanbanDialogs({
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
  selectedApplicationId,
  setSelectedApplicationId,
  onCreateStatus,
  onUpdateStatus,
  onDeleteStatus,
  isCreating,
  isUpdating,
  isDeleting,
}: IKanbanDialogsProps) {
  const { t } = useLocale()

  return (
    <>
      <StageDialog
        open={isAddColumnOpen}
        onOpenChange={setIsAddColumnOpen}
        title={t("recruitment:candidatesKanban.kanban.stageDialog.createTitle")}
        submitLabel={t("recruitment:candidatesKanban.kanban.stageDialog.createSubmit")}
        onSubmit={(event) => {
          event.preventDefault()
          if (columnName.trim()) onCreateStatus()
        }}
        name={columnName}
        setName={setColumnName}
        color={columnColor}
        setColor={setColumnColor}
        completed={columnIsCompleted}
        setCompleted={setColumnIsCompleted}
        isDefault={columnIsDefault}
        setDefault={setColumnIsDefault}
        pending={isCreating}
      />
      <StageDialog
        open={isEditColumnOpen}
        onOpenChange={setIsEditColumnOpen}
        title={t("recruitment:candidatesKanban.kanban.stageDialog.editTitle")}
        submitLabel={t("recruitment:candidatesKanban.kanban.stageDialog.editSubmit")}
        onSubmit={(event) => {
          event.preventDefault()
          if (selectedColumn && columnName.trim()) onUpdateStatus()
        }}
        name={columnName}
        setName={setColumnName}
        color={columnColor}
        setColor={setColumnColor}
        completed={columnIsCompleted}
        setCompleted={setColumnIsCompleted}
        isDefault={columnIsDefault}
        setDefault={setColumnIsDefault}
        defaultDisabled={selectedColumn?.isDefault}
        pending={isUpdating}
      />
      <DeleteColumnDialog
        open={isDeleteConfirmOpen}
        onOpenChange={setIsDeleteConfirmOpen}
        selectedColumn={selectedColumn}
        fallbackColumnId={fallbackColumnId}
        setFallbackColumnId={setFallbackColumnId}
        statuses={statuses}
        onConfirm={onDeleteStatus}
        isPending={isDeleting}
      />
      <ApplicationDetailPanel
        open={Boolean(selectedApplicationId)}
        onOpenChange={(open) => {
          if (!open) setSelectedApplicationId(null)
        }}
        applicationId={selectedApplicationId}
      />
    </>
  )
}
