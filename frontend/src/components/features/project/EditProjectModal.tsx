import { DatePicker } from "@/components/common"
import { ProjectTrackersDropdown } from "@/components/features/project/ProjectTrackersDropdown"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  PROJECT_STATUSES,
  TASK_CREATION_POLICIES,
  getProjectStatusLabel,
} from "@/config/entities/project.config"
import { SELECT_NONE_VALUE, useEditProjectForm } from "@/hooks/project/use-edit-project-form"
import { useProjectTrackers } from "@/hooks/project/use-project-tracker"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"
import type { IProjectTracker } from "@/types/project-tracker.types"
import type { IProject } from "@/types/project.types"

import type { Dispatch, SetStateAction } from "react"

function EditProjectMetaSection({
  editProjectStatus,
  setEditProjectStatus,
  editProjectPolicy,
  setEditProjectPolicy,
  editProjectLeader,
  setEditProjectLeader,
  allEmployees,
}: {
  editProjectStatus: string
  setEditProjectStatus: (v: string) => void
  editProjectPolicy: string
  setEditProjectPolicy: (v: string) => void
  editProjectLeader: string
  setEditProjectLeader: (v: string) => void
  allEmployees: IEmployee[]
}) {
  const { t } = useLocale()

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="editProjStatus" className="text-xs font-semibold text-muted-foreground">
            {t("project:coreDashboard.editModal.statusLabel")}
          </Label>
          <Select value={editProjectStatus} onValueChange={setEditProjectStatus}>
            <SelectTrigger
              id="editProjStatus"
              className="w-full h-10 border-border rounded-full px-4 bg-background"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" className="rounded-xl border-border bg-popover">
              {PROJECT_STATUSES.map((st) => (
                <SelectItem key={st} value={st} className="rounded-lg">
                  {getProjectStatusLabel(st)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="editProjPolicy" className="text-xs font-semibold text-muted-foreground">
            {t("project:coreDashboard.editModal.policyLabel")}
          </Label>
          <Select value={editProjectPolicy} onValueChange={setEditProjectPolicy}>
            <SelectTrigger
              id="editProjPolicy"
              className="w-full h-10 border-border rounded-full px-4 bg-background"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" className="rounded-xl border-border bg-popover">
              {TASK_CREATION_POLICIES.map((p) => (
                <SelectItem key={p} value={p} className="rounded-lg">
                  {p === "LEADER_ONLY"
                    ? t("project:coreDashboard.policy.leaderOnlyShort")
                    : t("project:coreDashboard.policy.allMembers")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="editProjLeader" className="text-xs font-semibold text-muted-foreground">
          {t("project:coreDashboard.editModal.leaderLabel")}
        </Label>
        <Select value={editProjectLeader} onValueChange={setEditProjectLeader}>
          <SelectTrigger
            id="editProjLeader"
            className="w-full h-10 border-border rounded-full px-4 bg-background"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="rounded-xl border-border bg-popover">
            <SelectItem value={SELECT_NONE_VALUE} className="rounded-lg">
              {t("project:coreDashboard.editModal.unassignedOption")}
            </SelectItem>
            {allEmployees.map((emp) => (
              <SelectItem key={emp.id} value={emp.id} className="rounded-lg">
                {emp.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  )
}

function EditProjectDatesSection({
  editProjectDealTarget,
  editProjectStart,
  setEditProjectStart,
  editProjectEnd,
  setEditProjectEnd,
}: {
  editProjectDealTarget: string
  editProjectStart: string
  setEditProjectStart: (v: string) => void
  editProjectEnd: string
  setEditProjectEnd: (v: string) => void
}) {
  const { t } = useLocale()

  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="editProjDealTarget" className="text-xs font-semibold text-muted-foreground">
          {t("project:coreDashboard.editModal.dealTargetLabel")}
        </Label>
        <Input
          id="editProjDealTarget"
          type="number"
          value={editProjectDealTarget}
          readOnly
          className="h-10 cursor-not-allowed rounded-full border-border bg-muted/40 px-4 text-sm text-muted-foreground"
        />
        <p className="text-[10px] text-muted-foreground">
          {t("project:coreDashboard.editModal.dealTargetReadonlyHint")}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="editProjStart" className="text-xs font-semibold text-muted-foreground">
            {t("project:coreDashboard.editModal.startDateLabel")}
          </Label>
          <DatePicker
            id="editProjStart"
            value={editProjectStart || null}
            onChange={(val) => {
              setEditProjectStart(val || "")
            }}
            placeholder={t("project:coreDashboard.editModal.startDatePlaceholder")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="editProjEnd" className="text-xs font-semibold text-muted-foreground">
            {t("project:coreDashboard.editModal.endDateLabel")}
          </Label>
          <DatePicker
            id="editProjEnd"
            value={editProjectEnd || null}
            minDate={editProjectStart}
            onChange={(val) => {
              setEditProjectEnd(val || "")
            }}
            placeholder={t("project:coreDashboard.editModal.endDatePlaceholder")}
          />
        </div>
      </div>
    </>
  )
}

function EditProjectFields({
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
  allEmployees,
  projectId,
  trackers,
  editProjectTrackers,
  setEditProjectTrackers,
  tempTrackers,
  setTempTrackers,
  isDropdownOpen,
  setIsDropdownOpen,
  editProjectError,
}: {
  editProjectName: string
  setEditProjectName: (v: string) => void
  editProjectDesc: string
  setEditProjectDesc: (v: string) => void
  editProjectStatus: string
  setEditProjectStatus: (v: string) => void
  editProjectPolicy: string
  setEditProjectPolicy: (v: string) => void
  editProjectLeader: string
  setEditProjectLeader: (v: string) => void
  editProjectStart: string
  setEditProjectStart: (v: string) => void
  editProjectEnd: string
  setEditProjectEnd: (v: string) => void
  editProjectDealTarget: string
  allEmployees: IEmployee[]
  projectId: string
  trackers: IProjectTracker[]
  editProjectTrackers: string[]
  setEditProjectTrackers: (v: string[]) => void
  tempTrackers: string[]
  setTempTrackers: Dispatch<SetStateAction<string[]>>
  isDropdownOpen: boolean
  setIsDropdownOpen: (v: boolean) => void
  editProjectError: string | null
}) {
  const { t } = useLocale()

  return (
    <>
      {editProjectError && (
        <div className="rounded-full bg-destructive/10 px-4 py-2 text-xs text-destructive font-medium border border-destructive/20">
          {editProjectError}
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="editProjName" className="text-xs font-semibold text-muted-foreground">
          {t("project:coreDashboard.editModal.nameLabel")}{" "}
          <span className="text-destructive">*</span>
        </Label>
        <Input
          id="editProjName"
          value={editProjectName}
          onChange={(e) => {
            setEditProjectName(e.target.value)
          }}
          className="h-10 text-sm border-border rounded-full px-4"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="editProjDesc" className="text-xs font-semibold text-muted-foreground">
          {t("project:coreDashboard.editModal.descLabel")}
        </Label>
        <Textarea
          id="editProjDesc"
          value={editProjectDesc}
          onChange={(e) => {
            setEditProjectDesc(e.target.value)
          }}
          className="min-h-[80px] rounded-xl border-border p-3 text-sm focus-visible:ring-1 focus-visible:ring-ring"
          placeholder={t("project:coreDashboard.editModal.descPlaceholder")}
        />
      </div>

      <EditProjectMetaSection
        editProjectStatus={editProjectStatus}
        setEditProjectStatus={setEditProjectStatus}
        editProjectPolicy={editProjectPolicy}
        setEditProjectPolicy={setEditProjectPolicy}
        editProjectLeader={editProjectLeader}
        setEditProjectLeader={setEditProjectLeader}
        allEmployees={allEmployees}
      />

      <ProjectTrackersDropdown
        projectId={projectId}
        trackers={trackers}
        selectedTrackers={editProjectTrackers}
        onApplyTrackers={setEditProjectTrackers}
        tempTrackers={tempTrackers}
        setTempTrackers={setTempTrackers}
        isOpen={isDropdownOpen}
        onOpenChange={setIsDropdownOpen}
      />

      <EditProjectDatesSection
        editProjectDealTarget={editProjectDealTarget}
        editProjectStart={editProjectStart}
        setEditProjectStart={setEditProjectStart}
        editProjectEnd={editProjectEnd}
        setEditProjectEnd={setEditProjectEnd}
      />
    </>
  )
}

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
      <DialogContent className="sm:max-w-[550px] rounded-xl bg-background border-border p-6 shadow-lg">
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
