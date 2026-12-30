import { TrackerDropdown } from "@/components/features/project/TrackerDropdown"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PROJECT_ROLES } from "@/config/entities/project.config"
import type { IDisplayRoleMember } from "@/hooks/project/use-project-position-rules"
import { useLocale } from "@/hooks/use-locale"
import type { IProjectRole } from "@/types/project-role.types"
import type { IProjectTracker } from "@/types/project-tracker.types"

import type React from "react"

import { Edit2, Plus, Trash2, X } from "lucide-react"

/** Props contract for `ProjectRoleRuleRow`. */
export interface IProjectRoleRuleRowProps {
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
}

/**
 * Presentational row displaying one project role's assigned members and allowed task trackers.
 */
export function ProjectRoleRuleRow({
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
}: IProjectRoleRuleRowProps) {
  const { t } = useLocale()
  const isDefaultRole = (PROJECT_ROLES as readonly string[]).includes(role.code)

  return (
    <div className="border border-border/50 rounded-xl p-4 bg-secondary/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex flex-col gap-1.5 shrink-0 min-w-60">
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
