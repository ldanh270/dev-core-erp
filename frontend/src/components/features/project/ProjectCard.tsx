import { EntityCard, StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Project } from "@/types/project.types"

import { Plus, User } from "lucide-react"
import { Link } from "react-router-dom"

export interface ProjectCardProps {
  project: Project
  currentUserId?: string
  hasAnyPermission: (permissions: string[]) => boolean
  onSelectProject: (projectId: string) => void
}

function formatProjectStatus(status: string) {
  if (status === "planning") return "Lập kế hoạch"
  if (status === "active") return "Đang chạy"
  if (status === "on_hold") return "Tạm dừng"
  if (status === "completed") return "Hoàn thành"
  if (status === "cancelled") return "Đã hủy"
  return status
}

function getProjectStatusVariant(status: string) {
  if (status === "active") return "success"
  if (status === "planning") return "neutral"
  if (status === "on_hold") return "warning"
  if (status === "completed") return "info"
  if (status === "cancelled") return "danger"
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
}: ProjectCardProps) {
  const isLeader = project.teamLeaderId === currentUserId
  const isAdminOrGM = hasAnyPermission(["project.update", "project.task.approve"])
  const canCreateInProj = isAdminOrGM || isLeader || project.taskCreationPolicy === "all_members"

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
                sessionStorage.setItem("activeProjectId", project.id)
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
