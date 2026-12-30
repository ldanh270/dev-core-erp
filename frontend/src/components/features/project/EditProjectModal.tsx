import { EditProjectFields } from "@/components/features/project/edit-project/EditProjectFields"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useEditProjectForm } from "@/hooks/project/use-edit-project-form"
import { useProjectTrackers } from "@/hooks/project/use-project-tracker"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"
import type { IProject } from "@/types/project.types"

export interface IEditProjectModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  project: IProject
  allEmployees: IEmployee[]
}

/** Modal dialog for editing project configuration, team leader, and trackers. */
export function EditProjectModal({
  isOpen,
  onOpenChange,
  projectId,
  project,
  allEmployees,
}: IEditProjectModalProps) {
  const { t } = useLocale()
  const { data: trackers = [] } = useProjectTrackers(projectId)

  const {
    editProjectName,
    setEditProjectName,
    editProjectDesc,
    setEditProjectDesc,
    editProjectStatus,
    setEditProjectStatus,
    editProjectPolicy,
    setEditProjectPolicy,
    editProjectLeader,
    setEditProjectLeader,
    editProjectStart,
    setEditProjectStart,
    editProjectEnd,
    setEditProjectEnd,
    editProjectDealTarget,
    editProjectTrackers,
    setEditProjectTrackers,
    tempTrackers,
    setTempTrackers,
    editProjectError,
    isDropdownOpen,
    setIsDropdownOpen,
    isPending,
    handleSubmit,
    handleClose,
  } = useEditProjectForm({
    isOpen,
    onOpenChange,
    projectId,
    project,
    trackers,
  })

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose()
        else onOpenChange(true)
      }}
    >
      <DialogContent className="sm:max-w-137.5 rounded-xl bg-background border-border p-6 shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-foreground">
            {t("project:coreDashboard.editModal.title")}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t("project:coreDashboard.editModal.description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-3">
          <EditProjectFields
            editProjectName={editProjectName}
            setEditProjectName={setEditProjectName}
            editProjectDesc={editProjectDesc}
            setEditProjectDesc={setEditProjectDesc}
            editProjectStatus={editProjectStatus}
            setEditProjectStatus={setEditProjectStatus}
            editProjectPolicy={editProjectPolicy}
            setEditProjectPolicy={setEditProjectPolicy}
            editProjectLeader={editProjectLeader}
            setEditProjectLeader={setEditProjectLeader}
            editProjectStart={editProjectStart}
            setEditProjectStart={setEditProjectStart}
            editProjectEnd={editProjectEnd}
            setEditProjectEnd={setEditProjectEnd}
            editProjectDealTarget={editProjectDealTarget}
            allEmployees={allEmployees}
            projectId={projectId}
            trackers={trackers}
            editProjectTrackers={editProjectTrackers}
            setEditProjectTrackers={setEditProjectTrackers}
            tempTrackers={tempTrackers}
            setTempTrackers={setTempTrackers}
            isDropdownOpen={isDropdownOpen}
            setIsDropdownOpen={setIsDropdownOpen}
            editProjectError={editProjectError}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="h-10 rounded-full px-5 text-sm"
              disabled={isPending}
            >
              {t("common:actions.cancel")}
            </Button>
            <Button
              type="submit"
              className="h-10 rounded-full px-5 text-sm bg-primary text-primary-foreground hover:bg-primary/95"
              disabled={isPending}
            >
              {isPending
                ? t("project:coreDashboard.editModal.savingButton")
                : t("project:coreDashboard.editModal.saveButton")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
