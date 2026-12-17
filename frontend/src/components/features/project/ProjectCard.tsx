import { EntityCard, StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { PROJECT_STATUS, getProjectStatusVariant } from "@/config/entities/project.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useLocale } from "@/hooks/use-locale"
import { i18n } from "@/i18n"
import { cn } from "@/lib/utils"
import type { IProject } from "@/types/project.types"

import { Plus, User } from "lucide-react"
import { Link } from "react-router-dom"

export interface IProjectCardProps {
  project: IProject
  currentUserId?: string
  hasAnyPermission: (permissions: string[]) => boolean
  onSelectProject: (projectId: string) => void
}

function formatProjectStatus(status: string) {
  switch (status) {
    case PROJECT_STATUS.PLANNING:
      return i18n.t("project:coreDashboard.status.planning")
    case PROJECT_STATUS.ACTIVE:
      return i18n.t("project:coreDashboard.status.activeShort")
    case PROJECT_STATUS.ON_HOLD:
      return i18n.t("project:coreDashboard.status.onHold")
    case PROJECT_STATUS.COMPLETED:
      return i18n.t("project:coreDashboard.status.completed")
    case PROJECT_STATUS.CANCELLED:
      return i18n.t("project:coreDashboard.status.cancelled")
    default:
      return status
  }
}

/**
 * ProjectCard — declarative thin wrapper powered by EntityCard primitive.
 */
export function ProjectCard({
  project,
  currentUserId,
  hasAnyPermission,
  onSelectProject,
}: IProjectCardProps) {
  const { t } = useLocale()
  const isLeader = project.teamLeaderId === currentUserId
  const isAdminOrGM = hasAnyPermission(["project.update", "project.task.approve"])
  const canCreateInProj = isAdminOrGM || isLeader || project.taskCreationPolicy === "ALL_MEMBERS"

  let memberRole: string = t("project:coreDashboard.card.roleMember")
  let roleBadgeColor = "bg-secondary text-secondary-foreground"
  if (isLeader) {
    memberRole = t("project:coreDashboard.card.roleLeader")
    roleBadgeColor = "bg-primary/10 text-primary border-primary/20"
  } else if (isAdminOrGM) {
    memberRole = t("project:coreDashboard.card.roleAdmin")
    roleBadgeColor = "bg-destructive/10 text-destructive border-destructive/20"
  }

  const leaderName = project.teamLeader?.fullName || t("project:coreDashboard.card.noLeader")

  return (
    <EntityCard
      title={project.name}
      status={
        <StatusPill
          label={formatProjectStatus(project.status)}
          variant={getProjectStatusVariant(project.status)}
        />
      }
      description={project.description || t("project:coreDashboard.card.noDescription")}
      meta={
        <span
          className="text-muted-foreground font-medium flex items-center gap-1 min-w-0"
          title={t("project:coreDashboard.card.leaderTooltip", { name: leaderName })}
        >
          <User className="size-3.5 shrink-0" />
          <span className="truncate max-w-[120px] sm:max-w-[140px] text-xs">{leaderName}</span>
        </span>
      }
      actions={
        <>
          {canCreateInProj && (
            <Link
              to={`/project/${project.id}/task/new`}
              onClick={(e) => {
                e.stopPropagation()
                sessionStorage.setItem(SYSTEM_CONFIG.STORAGE_KEYS.ACTIVE_PROJECT_ID, project.id)
              }}
              className="rounded-full bg-primary/10 hover:bg-primary/20 text-primary px-2.5 py-0.5 font-semibold text-xs flex items-center gap-1 transition-all duration-200 cursor-pointer"
            >
              <Plus className="size-3" />
              {t("project:coreDashboard.card.createTaskShort")}
            </Link>
          )}
          <Badge
            variant="outline"
            className={cn("rounded-full text-xs font-semibold px-2 py-0.5", roleBadgeColor)}
          >
            {memberRole}
          </Badge>
        </>
      }
      onClick={() => {
        onSelectProject(project.id)
      }}
    />
  )
}
