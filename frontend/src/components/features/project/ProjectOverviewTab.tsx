import { ProjectCapacityCopilotCard } from "@/components/features/project/ProjectCapacityCopilotCard"
import { ProjectIssueTrackingCard } from "@/components/features/project/overview/ProjectIssueTrackingCard"
import { ProjectMembersPanel } from "@/components/features/project/overview/ProjectMembersPanel"
import { ProjectProgressCard } from "@/components/features/project/overview/ProjectProgressCard"
import { ProjectSpentTimeCard } from "@/components/features/project/overview/ProjectSpentTimeCard"
import { ProjectTaskStatusDonutCard } from "@/components/features/project/overview/ProjectTaskStatusDonutCard"
import { useProjectOverviewTab } from "@/hooks/project/use-project-overview-tab"
import type { IProject, IProjectMember } from "@/types/project.types"
import type { ITask } from "@/types/task.types"

/** Props contract for `ProjectOverviewTab`. */
export interface IProjectOverviewTabProps {
  project: IProject
  projectId: string
  tasks: ITask[]
  totalTasksCount: number
  openTasksCount: number
  closedTasksCount: number
  trackerStats: Map<string, { open: number; closed: number; total: number }>
  totalEstimatedHours: number
  totalSpentHours: number
  members: IProjectMember[]
  canManageMembers: boolean
  onRemoveMember: (employeeId: string) => void
  onEditMember?: (member: IProjectMember) => void
}

/**
 * Composes the project overview dashboard tab from focused progress, status
 * donut, issue tracking, spent time, capacity copilot, and members cards.
 * Derived metrics live in `useProjectOverviewTab`.
 *
 * @param props - Project metadata, task metrics, tracker counts, and member actions (`IProjectOverviewTabProps`).
 */
export function ProjectOverviewTab({
  project,
  projectId,
  tasks,
  totalTasksCount,
  openTasksCount,
  closedTasksCount,
  trackerStats,
  totalEstimatedHours,
  totalSpentHours,
  members,
  canManageMembers,
  onRemoveMember,
  onEditMember,
}: IProjectOverviewTabProps) {
  const { done, completionRate, segments } = useProjectOverviewTab({ tasks, totalTasksCount })

  return (
    <div className="grid grid-cols-12 gap-6 outline-none">
      <div className="col-span-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ProjectProgressCard
          done={done}
          totalTasksCount={totalTasksCount}
          completionRate={completionRate}
        />
        <ProjectTaskStatusDonutCard totalTasksCount={totalTasksCount} segments={segments} />
      </div>

      <div className="col-span-12 xl:col-span-7 space-y-6">
        <ProjectIssueTrackingCard
          totalTasksCount={totalTasksCount}
          openTasksCount={openTasksCount}
          closedTasksCount={closedTasksCount}
          trackerStats={trackerStats}
        />

        <ProjectSpentTimeCard
          totalEstimatedHours={totalEstimatedHours}
          totalSpentHours={totalSpentHours}
        />

        <ProjectCapacityCopilotCard
          projectId={projectId}
          members={members}
          dealTargetPercent={project.dealTargetPercent}
        />
      </div>

      <div className="col-span-12 xl:col-span-5 space-y-6">
        <ProjectMembersPanel
          project={project}
          members={members}
          canManageMembers={canManageMembers}
          onRemoveMember={onRemoveMember}
          onEditMember={onEditMember}
        />
      </div>
    </div>
  )
}
