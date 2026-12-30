import { PageCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import { getProjectMemberWorkModeLabel } from "@/config/entities/project.config"
import { useLocale } from "@/hooks/use-locale"
import type { IProject, IProjectMember } from "@/types/project.types"
import { formatCurrency } from "@/utils/formatters"

import { Users } from "lucide-react"

/** Props contract for `ProjectMembersPanel`. */
export interface IProjectMembersPanelProps {
  project: IProject
  members: IProjectMember[]
  canManageMembers: boolean
  onRemoveMember: (employeeId: string) => void
  onEditMember?: (member: IProjectMember) => void
}

/**
 * Renders the project team leader and participating members roster with optional
 * edit and remove actions for managers.
 *
 * @param props - Project metadata, member list, RBAC flag, and member management callbacks (`IProjectMembersPanelProps`).
 */
export function ProjectMembersPanel({
  project,
  members,
  canManageMembers,
  onRemoveMember,
  onEditMember,
}: IProjectMembersPanelProps) {
  const { t } = useLocale()

  return (
    <PageCard className="p-6">
      <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
        <h3 className="font-bold text-base text-foreground flex items-center gap-1.5">
          <Users className="size-4 text-muted-foreground" />
          {t("project:coreDashboard.overview.membersTitle", { count: members.length })}
        </h3>
      </div>
      <div className="space-y-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {t("project:coreDashboard.overview.teamLeaderLabel")}
          </span>
          {project.teamLeader ? (
            <div className="flex items-center justify-between mt-1.5 bg-muted/20 p-2.5 rounded-xl border border-border/50">
              <div>
                <div className="text-sm font-semibold text-foreground">
                  {project.teamLeader.fullName}
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5">
                  {project.teamLeader.email}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic mt-1">
              {t("project:coreDashboard.overview.noTeamLeader")}
            </p>
          )}
        </div>

        <div className="space-y-2 pt-2 border-t border-border/40">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">
            {t("project:coreDashboard.overview.participatingMembersLabel")}
          </span>
          <div className="space-y-2 max-h-70 overflow-y-auto pr-1">
            {members.length > 0 ? (
              members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-2 rounded-xl hover:bg-muted/30 border border-transparent transition-colors"
                >
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      {member.employee?.fullName ||
                        t("project:coreDashboard.overview.unknownMember")}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {member.employee?.email || ""}
                      {member.role?.name ? ` · ${member.role.name}` : ""}
                    </div>
                    {(member.hourlyRate != null || member.workMode) && (
                      <div className="text-[10px] text-muted-foreground mt-0.5">
                        {member.hourlyRate != null
                          ? `${formatCurrency(member.hourlyRate)}${t("project:coreDashboard.overview.perHourSuffix")}`
                          : null}
                        {member.hourlyRate != null && member.workMode ? " · " : null}
                        {member.workMode ? getProjectMemberWorkModeLabel(member.workMode) : null}
                      </div>
                    )}
                  </div>

                  {canManageMembers && (
                    <div className="flex items-center gap-1">
                      {onEditMember && (
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          className="text-primary hover:bg-primary/10 rounded-full cursor-pointer text-xs h-7 px-3"
                          onClick={() => {
                            onEditMember(member)
                          }}
                        >
                          {t("project:coreDashboard.overview.editButton")}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        className="text-destructive hover:bg-destructive/10 rounded-full cursor-pointer text-xs h-7 px-3"
                        onClick={() => {
                          onRemoveMember(member.employeeId)
                        }}
                      >
                        {t("project:coreDashboard.overview.removeButton")}
                      </Button>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground italic">
                {t("project:coreDashboard.overview.noMembers")}
              </p>
            )}
          </div>
        </div>
      </div>
    </PageCard>
  )
}
