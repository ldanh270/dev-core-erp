import { PageCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TASK_TRACKERS, getProjectMemberWorkModeLabel } from "@/config/entities/project.config"
import { useLocale } from "@/hooks/use-locale"
import type { IProject, IProjectMember } from "@/types/project.types"
import type { ITask } from "@/types/task.types"
import { formatCurrency } from "@/utils/formatters"

import { useMemo } from "react"

import { BarChart3, Clock, TrendingUp, Users } from "lucide-react"

import { ProjectCapacityCopilotCard } from "./ProjectCapacityCopilotCard"

interface ITaskStatusSegment {
  value: number
  label: string
  color: string
  text: string
  bg: string
}

const RADIUS = 50
const STROKE_WIDTH = 14
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

interface ISegmentWithOffset extends ITaskStatusSegment {
  segmentPercent: number
  accumulatedOffset: number
}

function computeSegmentsWithOffsets(
  segments: ITaskStatusSegment[],
  totalTasksCount: number,
): ISegmentWithOffset[] {
  let acc = 0
  return segments.map((seg) => {
    const segmentPercent = totalTasksCount > 0 ? (seg.value / totalTasksCount) * 100 : 0
    const accumulatedOffset = -(acc / 100) * CIRCUMFERENCE
    acc += segmentPercent
    return {
      ...seg,
      segmentPercent,
      accumulatedOffset,
    }
  })
}

function ProjectProgressCard({
  done,
  totalTasksCount,
  completionRate,
}: {
  done: number
  totalTasksCount: number
  completionRate: number
}) {
  const { t } = useLocale()

  return (
    <PageCard className="p-6 flex flex-col items-center justify-center text-center relative overflow-hidden bg-linear-to-br from-card to-card/50">
      <div className="absolute top-3 left-4 flex items-center gap-1.5 text-xs text-muted-foreground font-semibold">
        <TrendingUp className="size-3.5 text-emerald-500" />
        {t("project:coreDashboard.overview.progressTitle")}
      </div>
      <div className="relative flex items-center justify-center my-6">
        <svg className="size-32 transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r="50"
            className="stroke-muted/30"
            strokeWidth="10"
            fill="transparent"
          />
          <circle
            cx="64"
            cy="64"
            r="50"
            className="stroke-emerald-500 transition-all duration-500"
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 50}
            strokeDashoffset={2 * Math.PI * 50 * (1 - completionRate / 100)}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-foreground">{completionRate}%</span>
          <span className="text-[10px] text-muted-foreground font-medium">
            {t("project:coreDashboard.overview.completedLabel")}
          </span>
        </div>
      </div>
      <div className="text-xs font-semibold text-muted-foreground">
        {t("project:coreDashboard.overview.completedSummaryStart")}{" "}
        <span className="text-emerald-500 font-bold">{done}</span>{" "}
        {t("project:coreDashboard.overview.completedSummaryOf")}{" "}
        <span className="text-foreground font-bold">{totalTasksCount}</span>{" "}
        {t("project:coreDashboard.overview.completedSummaryTasks")}
      </div>
    </PageCard>
  )
}

function ProjectTaskStatusDonutCard({
  totalTasksCount,
  segments,
}: {
  totalTasksCount: number
  segments: ITaskStatusSegment[]
}) {
  const { t } = useLocale()
  const segmentsWithOffsets = useMemo(
    () => computeSegmentsWithOffsets(segments, totalTasksCount),
    [segments, totalTasksCount],
  )

  return (
    <PageCard className="p-6 col-span-1 lg:col-span-2 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden bg-linear-to-br from-card to-card/50">
      <div className="absolute top-3 left-4 flex items-center gap-1.5 text-xs text-muted-foreground font-semibold">
        <BarChart3 className="size-3.5 text-blue-500" />
        {t("project:coreDashboard.overview.taskStatusTitle")}
      </div>

      <div className="relative flex items-center justify-center size-36 mt-4 md:mt-0 shrink-0">
        {totalTasksCount === 0 ? (
          <div className="flex flex-col items-center justify-center text-center">
            <svg className="size-32">
              <circle
                cx="64"
                cy="64"
                r="50"
                className="stroke-muted/20"
                strokeWidth="12"
                fill="transparent"
              />
            </svg>
            <div className="absolute text-[10px] text-muted-foreground font-medium">
              {t("project:coreDashboard.overview.noData")}
            </div>
          </div>
        ) : (
          <>
            <svg className="size-32 transform -rotate-90">
              {segmentsWithOffsets.map((seg, idx) => (
                <circle
                  key={idx}
                  cx="64"
                  cy="64"
                  r={RADIUS}
                  className={`${seg.color} transition-all duration-300 hover:opacity-85`}
                  strokeWidth={STROKE_WIDTH}
                  fill="transparent"
                  strokeDasharray={`${(seg.segmentPercent / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                  strokeDashoffset={seg.accumulatedOffset}
                />
              ))}
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-foreground">{totalTasksCount}</span>
              <span className="text-[10px] text-muted-foreground font-medium">
                {t("project:coreDashboard.overview.tasksUnit")}
              </span>
            </div>
          </>
        )}
      </div>

      <div className="w-full grid grid-cols-2 gap-3 mt-4 md:mt-0">
        {segments.length === 0 ? (
          <div className="col-span-2 text-xs text-muted-foreground italic text-center py-4">
            {t("project:coreDashboard.overview.noStatusStats")}
          </div>
        ) : (
          segments.map((seg, idx) => {
            const percent =
              totalTasksCount > 0 ? Math.round((seg.value / totalTasksCount) * 100) : 0
            return (
              <div
                key={idx}
                className="flex items-center justify-between p-2 rounded-xl border border-border/40 bg-muted/10 hover:bg-muted/20 transition-all duration-200"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className={`size-2.5 rounded-full ${seg.bg} shrink-0`} />
                  <span className="text-xs font-semibold text-muted-foreground truncate">
                    {seg.label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  <span className="text-xs font-bold text-foreground">{seg.value}</span>
                  <span className="text-[9px] text-muted-foreground font-medium">({percent}%)</span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </PageCard>
  )
}

function ProjectIssueTrackingCard({
  totalTasksCount,
  openTasksCount,
  closedTasksCount,
  trackerStats,
}: {
  totalTasksCount: number
  openTasksCount: number
  closedTasksCount: number
  trackerStats: Map<string, { open: number; closed: number; total: number }>
}) {
  const { t } = useLocale()

  return (
    <PageCard className="p-6">
      <h3 className="font-bold text-base text-foreground mb-4 border-b border-border pb-2">
        {t("project:coreDashboard.overview.issueTrackingTitle")}
      </h3>
      <div className="relative overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent h-10">
              <TableHead className="font-semibold text-xs">
                {t("project:coreDashboard.overview.colTrackerType")}
              </TableHead>
              <TableHead className="font-semibold text-xs text-center w-24">
                {t("project:coreDashboard.overview.colOpen")}
              </TableHead>
              <TableHead className="font-semibold text-xs text-center w-24">
                {t("project:coreDashboard.overview.colClosed")}
              </TableHead>
              <TableHead className="font-semibold text-xs text-right w-24">
                {t("project:coreDashboard.overview.colTotal")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {TASK_TRACKERS.map((tr) => {
              const stat = trackerStats.get(tr) || { open: 0, closed: 0, total: 0 }
              if (stat.total === 0) return null
              return (
                <TableRow key={tr} className="h-12 hover:bg-muted/30">
                  <TableCell className="font-bold text-xs uppercase text-muted-foreground">
                    {tr}
                  </TableCell>
                  <TableCell className="text-center font-semibold text-xs text-blue-600 dark:text-blue-400">
                    {stat.open}
                  </TableCell>
                  <TableCell className="text-center font-semibold text-xs text-emerald-600 dark:text-emerald-400">
                    {stat.closed}
                  </TableCell>
                  <TableCell className="text-right font-bold text-xs">{stat.total}</TableCell>
                </TableRow>
              )
            })}
            {totalTasksCount === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-xs text-muted-foreground py-6">
                  {t("project:coreDashboard.overview.noTasksCreated")}
                </TableCell>
              </TableRow>
            )}
            {totalTasksCount > 0 && (
              <TableRow className="bg-muted/20 font-bold">
                <TableCell className="font-bold text-xs">
                  {t("project:coreDashboard.overview.totalRow")}
                </TableCell>
                <TableCell className="text-center text-xs text-blue-600 dark:text-blue-400">
                  {openTasksCount}
                </TableCell>
                <TableCell className="text-center text-xs text-emerald-600 dark:text-emerald-400">
                  {closedTasksCount}
                </TableCell>
                <TableCell className="text-right text-xs">{totalTasksCount}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </PageCard>
  )
}

function ProjectSpentTimeCard({
  totalEstimatedHours,
  totalSpentHours,
}: {
  totalEstimatedHours: number
  totalSpentHours: number
}) {
  const { t } = useLocale()

  return (
    <PageCard className="p-6">
      <h3 className="font-bold text-base text-foreground mb-4 border-b border-border pb-2 flex items-center gap-1.5">
        <Clock className="size-4 text-muted-foreground" />
        {t("project:coreDashboard.overview.spentTimeTitle")}
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-border p-4 bg-muted/20 flex flex-col justify-center">
          <span className="text-xs text-muted-foreground font-semibold">
            {t("project:coreDashboard.overview.estimatedLabel")}
          </span>
          <span className="text-2xl font-black mt-1 text-foreground">
            {totalEstimatedHours.toFixed(1)}{" "}
            <span className="text-xs font-normal">
              {t("project:coreDashboard.overview.hoursUnit")}
            </span>
          </span>
        </div>
        <div className="rounded-xl border border-border p-4 bg-primary/5 flex flex-col justify-center">
          <span className="text-xs text-primary font-semibold">
            {t("project:coreDashboard.overview.spentLabel")}
          </span>
          <span className="text-2xl font-black mt-1 text-primary">
            {totalSpentHours.toFixed(1)}{" "}
            <span className="text-xs font-normal">
              {t("project:coreDashboard.overview.hoursUnit")}
            </span>
          </span>
        </div>
      </div>
    </PageCard>
  )
}

function ProjectMembersPanel({
  project,
  members,
  canManageMembers,
  onRemoveMember,
  onEditMember,
}: {
  project: IProject
  members: IProjectMember[]
  canManageMembers: boolean
  onRemoveMember: (employeeId: string) => void
  onEditMember?: (member: IProjectMember) => void
}) {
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

interface IProjectOverviewTabProps {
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

/** Project overview tab presenting description, trackers breakdown, and progress stats. */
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
  const { t } = useLocale()
  const { done, completionRate, segments } = useMemo(() => {
    const todo = tasks.filter((item) => item.status === "TODO").length
    const inProgress = tasks.filter((item) => item.status === "IN_PROGRESS").length
    const inReview = tasks.filter((item) => item.status === "IN_REVIEW").length
    const doneCount = tasks.filter((item) => item.status === "DONE").length
    const reopened = tasks.filter((item) => item.status === "REOPENED").length
    const cancelled = tasks.filter((item) => item.status === "CANCELLED").length

    const rate = totalTasksCount > 0 ? Math.round((doneCount / totalTasksCount) * 100) : 0

    const segs: ITaskStatusSegment[] = [
      {
        value: doneCount,
        label: t("project:coreDashboard.overview.statusDone"),
        color: "stroke-emerald-500",
        text: "text-emerald-500",
        bg: "bg-emerald-500",
      },
      {
        value: inProgress,
        label: t("project:coreDashboard.overview.statusInProgress"),
        color: "stroke-blue-500",
        text: "text-blue-500",
        bg: "bg-blue-500",
      },
      {
        value: inReview,
        label: t("project:coreDashboard.overview.statusInReview"),
        color: "stroke-yellow-500",
        text: "text-yellow-500",
        bg: "bg-yellow-500",
      },
      {
        value: reopened,
        label: t("project:coreDashboard.overview.statusReopened"),
        color: "stroke-purple-500",
        text: "text-purple-500",
        bg: "bg-purple-500",
      },
      {
        value: todo,
        label: t("project:coreDashboard.overview.statusTodo"),
        color: "stroke-slate-400",
        text: "text-slate-400",
        bg: "bg-slate-400",
      },
      {
        value: cancelled,
        label: t("project:coreDashboard.overview.statusCancelled"),
        color: "stroke-red-500",
        text: "text-red-500",
        bg: "bg-red-500",
      },
    ].filter((s) => s.value > 0)

    return { done: doneCount, completionRate: rate, segments: segs }
  }, [tasks, totalTasksCount, t])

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
