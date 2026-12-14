import { EntityCard, StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { SYSTEM_CONFIG } from "@/config/system.config"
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
  if (status === "PLANNING") return "Lập kế hoạch"
  if (status === "ACTIVE") return "Đang chạy"
  if (status === "ON_HOLD") return "Tạm dừng"
  if (status === "COMPLETED") return "Hoàn thành"
  if (status === "CANCELLED") return "Đã hủy"
  return status
}

function getProjectStatusVariant(status: string) {
  if (status === "ACTIVE") return "success"
  if (status === "PLANNING") return "neutral"
  if (status === "ON_HOLD") return "warning"
  if (status === "COMPLETED") return "info"
  if (status === "CANCELLED") return "danger"
  return "neutral"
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
  const isLeader = project.teamLeaderId === currentUserId
  const isAdminOrGM = hasAnyPermission(["project.update", "project.task.approve"])
  const canCreateInProj = isAdminOrGM || isLeader || project.taskCreationPolicy === "ALL_MEMBERS"

  let memberRole = "Thành viên"
  let roleBadgeColor = "bg-secondary text-secondary-foreground"
  if (isLeader) {
    memberRole = "Trưởng nhóm"
    roleBadgeColor = "bg-primary/10 text-primary border-primary/20"
  } else if (isAdminOrGM) {
    memberRole = "Quản trị viên"
    roleBadgeColor = "bg-destructive/10 text-destructive border-destructive/20"
  }

  const leaderName = project.teamLeader?.fullName || "Chưa có"

  return (
    <EntityCard
      title={project.name}
      status={
        <StatusPill
          label={formatProjectStatus(project.status)}
          variant={getProjectStatusVariant(project.status)}
        />
      }
      description={project.description || "Không có mô tả dự án."}
      meta={
        <span
          className="text-muted-foreground font-medium flex items-center gap-1 min-w-0"
          title={`Trưởng nhóm: ${leaderName}`}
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
              Tạo CV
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
