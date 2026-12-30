import { DatePicker } from "@/components/common"
import { ProjectTrackersDropdown } from "@/components/features/project/ProjectTrackersDropdown"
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
  TASK_CREATION_POLICY,
  getProjectStatusLabel,
} from "@/config/entities/project.config"
import { SELECT_NONE_VALUE } from "@/hooks/project/use-edit-project-form"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"
import type { IProjectTracker } from "@/types/project-tracker.types"

import type { Dispatch, SetStateAction } from "react"

/** Props contract for `EditProjectMetaSection`. */
export interface IEditProjectMetaSectionProps {
  editProjectStatus: string
  setEditProjectStatus: (v: string) => void
  editProjectPolicy: string
  setEditProjectPolicy: (v: string) => void
  editProjectLeader: string
  setEditProjectLeader: (v: string) => void
  allEmployees: IEmployee[]
}

/** Renders status, task-creation policy, and team-leader selectors for `EditProjectModal`. */
export function EditProjectMetaSection({
  editProjectStatus,
  setEditProjectStatus,
  editProjectPolicy,
  setEditProjectPolicy,
  editProjectLeader,
  setEditProjectLeader,
  allEmployees,
}: IEditProjectMetaSectionProps) {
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
                  {p === TASK_CREATION_POLICY.LEADER_ONLY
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

/** Props contract for `EditProjectFields`. */
export interface IEditProjectFieldsProps {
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
}

/** Renders the complete form field layout inside `EditProjectModal`. */
export function EditProjectFields({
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
}: IEditProjectFieldsProps) {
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
          className="min-h-20 rounded-xl border-border p-3 text-sm focus-visible:ring-1 focus-visible:ring-ring"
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
