import { PageCard } from "@/components/common"
import { AssignMemberToRoleDialog } from "@/components/features/project/position-rules/AssignMemberToRoleDialog"
import { ProjectRoleFormDialog } from "@/components/features/project/position-rules/ProjectRoleFormDialog"
import { ProjectRoleRuleRow } from "@/components/features/project/position-rules/ProjectRoleRuleRow"
import { Button } from "@/components/ui/button"
import { useProjectPositionRules } from "@/hooks/project/use-project-position-rules"
import { useLocale } from "@/hooks/use-locale"

import { Plus, RefreshCw, Save } from "lucide-react"

interface IProjectPositionRulesProps {
  projectId: string
}

/**
 * RBAC and member role assignment matrix management tab for project positions.
 * UI only; role, member, and tracker rule mutations live in `useProjectPositionRules`.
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
