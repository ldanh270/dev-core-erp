import { PageCard } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { PROJECT_ROLES } from "@/config/entities/project.config"
import {
  type IDisplayRoleMember,
  SELECT_NONE_VALUE,
  useProjectPositionRules,
} from "@/hooks/project/use-project-position-rules"
import { useLocale } from "@/hooks/use-locale"
import type { IProjectRole } from "@/types/project-role.types"
import type { IProjectTracker } from "@/types/project-tracker.types"
import type { IProjectMember } from "@/types/project.types"

import type React from "react"

import { Edit2, Plus, RefreshCw, Save, Trash2, X } from "lucide-react"

import { TrackerDropdown } from "./TrackerDropdown"

function ProjectRoleFormDialog({
  isOpen,
  onOpenChange,
  editingId,
  roleName,
  roleCode,
  setRoleCode,
  onNameChange,
  onSubmit,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  editingId: string | null
  roleName: string
  roleCode: string
  setRoleCode: (code: string) => void
  onNameChange: (name: string) => void
  onSubmit: (e: React.FormEvent) => void
}) {
  const { t } = useLocale()

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            {editingId
              ? t("project:coreDashboard.positionRules.roleDialogEditTitle")
              : t("project:coreDashboard.positionRules.roleDialogCreateTitle")}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {t("project:coreDashboard.positionRules.roleDialogDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-6 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="role_name" className="text-xs font-bold">
              {t("project:coreDashboard.positionRules.roleNameLabel")}
            </Label>
            <Input
              id="role_name"
              value={roleName}
              onChange={(e) => {
                onNameChange(e.target.value)
              }}
              placeholder={t("project:coreDashboard.positionRules.roleNamePlaceholder")}
              className="rounded-full h-10 text-sm"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="role_code" className="text-xs font-bold">
              {t("project:coreDashboard.positionRules.roleCodeLabel")}
            </Label>
            <Input
              id="role_code"
              value={roleCode}
              onChange={(e) => {
                setRoleCode(e.target.value)
              }}
              placeholder={t("project:coreDashboard.positionRules.roleCodePlaceholder")}
              className="rounded-full h-10 text-sm font-mono"
              disabled
              required
            />
          </div>

          <DialogFooter className="border-t border-border/40 pt-4 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false)
              }}
              className="rounded-full text-xs h-9"
            >
              {t("common:actions.cancel")}
            </Button>
            <Button
              type="submit"
              className="rounded-full text-xs h-9 bg-primary text-primary-foreground hover:bg-primary/95"
            >
              {editingId
                ? t("project:coreDashboard.positionRules.roleDialogUpdateButton")
                : t("project:coreDashboard.positionRules.roleDialogCreateButton")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AssignMemberToRoleDialog({
  isOpen,
  onOpenChange,
  targetRole,
  selectedEmpId,
  onSelectedEmpIdChange,
  addMemberError,
  isSubmitting,
  members,
  teamLeaderId,
  onSubmit,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  targetRole: IProjectRole | null
  selectedEmpId: string
  onSelectedEmpIdChange: (id: string) => void
  addMemberError: string | null
  isSubmitting: boolean
  members: IProjectMember[]
  teamLeaderId?: string | null
  onSubmit: (e: React.FormEvent) => void
}) {
  const { t } = useLocale()

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-xl bg-background border-border p-6 shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-foreground">
            {t("project:coreDashboard.positionRules.assignDialogTitle", {
              name: targetRole?.name ?? "",
            })}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t("project:coreDashboard.positionRules.assignDialogDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-3">
          {addMemberError && (
            <div className="rounded-full bg-destructive/10 px-4 py-2 text-xs text-destructive font-medium border border-destructive/20">
              {addMemberError}
            </div>
          )}

          <div className="space-y-1.5">
            <Label
              htmlFor="directMemberEmp"
              className="text-xs font-semibold text-muted-foreground"
            >
              {t("project:coreDashboard.positionRules.selectMemberLabel")}
            </Label>
            <Select value={selectedEmpId} onValueChange={onSelectedEmpIdChange}>
              <SelectTrigger
                id="directMemberEmp"
                className="w-full h-10 border-border rounded-full px-4 bg-background"
              >
                <SelectValue
                  placeholder={t("project:coreDashboard.positionRules.selectMemberPlaceholder")}
                />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border bg-popover">
                <SelectItem value={SELECT_NONE_VALUE} className="rounded-lg">
                  {t("project:coreDashboard.positionRules.selectMemberPlaceholder")}
                </SelectItem>
                {members
                  .filter((m) => m.employeeId !== teamLeaderId && m.roleId !== targetRole?.id)
                  .map((m) => (
                    <SelectItem key={m.employeeId} value={m.employeeId} className="rounded-lg">
                      {t("project:coreDashboard.positionRules.currentRoleOption", {
                        name:
                          m.employee?.fullName ||
                          t("project:coreDashboard.positionRules.unknownMember"),
                        role:
                          m.role?.name || t("project:coreDashboard.positionRules.unassignedRole"),
                      })}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="border-t border-border/40 pt-4 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false)
              }}
              className="rounded-full text-xs h-9"
              disabled={isSubmitting}
            >
              {t("common:actions.cancel")}
            </Button>
            <Button
              type="submit"
              className="rounded-full text-xs h-9 bg-primary text-primary-foreground hover:bg-primary/95"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? t("project:coreDashboard.positionRules.assigningButton")
                : t("common:actions.confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ProjectRoleRuleRow({
  role,
  idx,
  totalRoles,
  allowed,
  trackers,
  roleMembers,
  openDropdown,
  setOpenDropdown,
  onOpenEdit,
  onRoleDelete,
  onOpenAddMember,
  onRemoveMember,
  onToggleTracker,
  onSelectAllTrackers,
  onClearAllTrackers,
}: {
  role: IProjectRole
  idx: number
  totalRoles: number
  allowed: string[]
  trackers: IProjectTracker[]
  roleMembers: IDisplayRoleMember[]
  openDropdown: { roleId: string; type: "tracker" | null }
  setOpenDropdown: React.Dispatch<React.SetStateAction<{ roleId: string; type: "tracker" | null }>>
  onOpenEdit: (role: IProjectRole) => void
  onRoleDelete: (id: string, code: string) => void
  onOpenAddMember: (role: IProjectRole) => void
  onRemoveMember: (employeeId: string, role: IProjectRole) => void
  onToggleTracker: (key: string) => void
  onSelectAllTrackers: () => void
  onClearAllTrackers: () => void
}) {
  const { t } = useLocale()
  const isDefaultRole = (PROJECT_ROLES as readonly string[]).includes(role.code)

  return (
    <div className="border border-border/50 rounded-xl p-4 bg-secondary/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex flex-col gap-1.5 shrink-0 min-w-[240px]">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm text-foreground">{role.name}</span>
          <Badge
            variant="outline"
            className="rounded-full text-[9px] font-mono font-bold border-border bg-background"
          >
            {role.code}
          </Badge>
          <div className="flex items-center gap-1 ml-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                onOpenEdit(role)
              }}
              className="size-7 rounded-full hover:bg-muted"
            >
              <Edit2 className="size-3 text-muted-foreground hover:text-foreground" />
            </Button>
            {!isDefaultRole && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  onRoleDelete(role.id, role.code)
                }}
                className="size-7 rounded-full hover:bg-red-500/10 hover:text-red-600"
              >
                <Trash2 className="size-3 text-red-500" />
              </Button>
            )}
          </div>
        </div>

        {/* Selected trackers display under role name */}
        <div className="flex flex-wrap gap-1 mt-0.5">
          {allowed.length === trackers.length ? (
            <Badge
              variant="secondary"
              className="rounded-full text-[9px] px-2 py-0.5 bg-muted text-muted-foreground border-transparent"
            >
              {t("project:coreDashboard.positionRules.allowAllBadge")}
            </Badge>
          ) : allowed.length === 0 ? (
            <Badge
              variant="destructive"
              className="rounded-full text-[9px] px-2 py-0.5 border-transparent bg-red-500 text-white"
            >
              {t("project:coreDashboard.positionRules.selectAtLeastOneBadge")}
            </Badge>
          ) : (
            allowed.map((k) => {
              const match = trackers.find((item) => item.code === k)
              const label = match ? match.name : k
              return (
                <Badge
                  key={k}
                  variant="outline"
                  className="rounded-full text-[9px] px-2 py-0.5 border-primary/20 bg-primary/5 text-primary"
                >
                  {label}
                </Badge>
              )
            })
          )}
        </div>

        {/* Members belonging to this role */}
        <div className="mt-3 flex items-center gap-1.5 flex-wrap">
          <div className="flex items-center gap-1 mr-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {t("project:coreDashboard.positionRules.membersCountLabel", {
                count: roleMembers.length,
              })}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                onOpenAddMember(role)
              }}
              className="size-5 rounded-full hover:bg-muted text-primary cursor-pointer"
              title={t("project:coreDashboard.positionRules.addMemberToRoleTitle")}
            >
              <Plus className="size-3" />
            </Button>
          </div>
          {roleMembers.length === 0 ? (
            <span className="text-[10px] text-muted-foreground italic">
              {t("project:coreDashboard.positionRules.noMembersInRole")}
            </span>
          ) : (
            roleMembers.map((m) => (
              <Badge
                key={m.id}
                variant="secondary"
                className="rounded-full text-[10px] px-2.5 py-0.5 bg-background text-foreground font-semibold border border-border shadow-sm flex items-center gap-1"
              >
                <span>
                  {m.employee?.fullName || t("project:coreDashboard.positionRules.unknownMember")}
                </span>
                {m.isTeamLeaderField && (
                  <span className="text-[8px] text-primary font-bold uppercase">
                    {t("project:coreDashboard.positionRules.leadBadge")}
                  </span>
                )}
                {!m.isTeamLeaderField && (
                  <button
                    type="button"
                    onClick={() => {
                      onRemoveMember(m.employeeId, role)
                    }}
                    className="hover:text-destructive cursor-pointer rounded-full p-0.5"
                    title={t("project:coreDashboard.positionRules.removeFromRoleTitle")}
                  >
                    <X className="size-2.5 text-muted-foreground hover:text-destructive transition-colors" />
                  </button>
                )}
              </Badge>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-wrap md:flex-nowrap items-center gap-4 flex-1 justify-end">
        <div className="space-y-1 w-full max-w-[320px] relative">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
            {t("project:coreDashboard.positionRules.allowedTrackersLabel")}
          </span>
          <TrackerDropdown
            roleId={role.id}
            allowed={allowed}
            trackers={trackers}
            onToggle={onToggleTracker}
            onSelectAll={onSelectAllTrackers}
            onClearAll={onClearAllTrackers}
            openDropdown={openDropdown}
            setOpenDropdown={setOpenDropdown}
            openUpward={totalRoles > 2 && idx >= totalRoles - 2}
          />
        </div>
      </div>
    </div>
  )
}

interface IProjectPositionRulesProps {
  projectId: string
}

/**
 * RBAC and member role assignment matrix management tab for project positions.
 */
export function ProjectPositionRules({ projectId }: IProjectPositionRulesProps) {
  const { t } = useLocale()
  const {
    roles,
    trackers,
    members,
    project,
    isLoading,
    isUpdating,
    localRules,
    setLocalRules,
    openDropdown,
    setOpenDropdown,
    isModalOpen,
    setIsModalOpen,
    editingId,
    roleName,
    roleCode,
    setRoleCode,
    handleNameChange,
    handleOpenCreate,
    handleOpenEdit,
    handleRoleSubmit,
    handleRoleDelete,
    handleToggle,
    handleSave,
    isAddMemberModalOpen,
    setIsAddMemberModalOpen,
    targetRole,
    selectedEmpId,
    setSelectedEmpId,
    addMemberError,
    isSubmittingMember,
    handleOpenAddMemberToRole,
    handleRemoveMemberFromRole,
    handleAddMemberSubmit,
    getRoleMembers,
  } = useProjectPositionRules(projectId)

  return (
    <>
      <PageCard className="p-6 rounded-xl border border-border/80 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-4">
          <div>
            <h3 className="text-lg font-bold text-foreground">
              {t("project:coreDashboard.positionRules.title")}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("project:coreDashboard.positionRules.description")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenCreate}
              className="rounded-full text-xs font-semibold gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="size-3.5" />
              {t("project:coreDashboard.positionRules.addRoleButton")}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSave}
              disabled={isUpdating || isLoading}
              className="rounded-full text-xs font-semibold gap-1.5 shadow-xs cursor-pointer"
            >
              {isUpdating ? (
                <>
                  <RefreshCw className="size-3.5 animate-spin" />
                  {t("project:coreDashboard.positionRules.savingButton")}
                </>
              ) : (
                <>
                  <Save className="size-3.5" />
                  {t("project:coreDashboard.positionRules.saveButton")}
                </>
              )}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4 py-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 bg-muted/30 border border-border/30 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : roles.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground text-sm italic">
            {t("project:coreDashboard.positionRules.emptyRoles")}
          </div>
        ) : (
          <div className="space-y-4">
            {roles.map((role, idx) => {
              const allowed = localRules[role.id] ?? trackers.map((t) => t.code)
              const roleMembers = getRoleMembers(role)

              return (
                <ProjectRoleRuleRow
                  key={role.id}
                  role={role}
                  idx={idx}
                  totalRoles={roles.length}
                  allowed={allowed}
                  trackers={trackers}
                  roleMembers={roleMembers}
                  openDropdown={openDropdown}
                  setOpenDropdown={setOpenDropdown}
                  onOpenEdit={handleOpenEdit}
                  onRoleDelete={handleRoleDelete}
                  onOpenAddMember={handleOpenAddMemberToRole}
                  onRemoveMember={handleRemoveMemberFromRole}
                  onToggleTracker={(key) => handleToggle(role.id, key)}
                  onSelectAllTrackers={() => {
                    setLocalRules((prev) => ({
                      ...prev,
                      [role.id]: trackers.map((t) => t.code),
                    }))
                  }}
                  onClearAllTrackers={() => {
                    setLocalRules((prev) => ({
                      ...prev,
                      [role.id]: [],
                    }))
                  }}
                />
              )
            })}
          </div>
        )}
      </PageCard>

      <ProjectRoleFormDialog
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        editingId={editingId}
        roleName={roleName}
        roleCode={roleCode}
        setRoleCode={setRoleCode}
        onNameChange={handleNameChange}
        onSubmit={handleRoleSubmit}
      />

      <AssignMemberToRoleDialog
        isOpen={isAddMemberModalOpen}
        onOpenChange={setIsAddMemberModalOpen}
        targetRole={targetRole}
        selectedEmpId={selectedEmpId}
        onSelectedEmpIdChange={setSelectedEmpId}
        addMemberError={addMemberError}
        isSubmitting={isSubmittingMember}
        members={members}
        teamLeaderId={project?.teamLeaderId}
        onSubmit={handleAddMemberSubmit}
      />
    </>
  )
}
