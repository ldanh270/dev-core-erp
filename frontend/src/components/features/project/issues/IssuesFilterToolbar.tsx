import { PageCard } from "@/components/common"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TASK_PRIORITIES, TASK_TRACKERS } from "@/config/entities/project.config"
import { useLocale } from "@/hooks/use-locale"
import type { IProjectMember } from "@/types/project.types"

import { Search } from "lucide-react"

import { ALL_FILTER_VALUE, formatPriority, formatTracker } from "./COLUMN_METADATA"

interface IIssuesFilterToolbarProps {
  issueSearch: string
  setIssueSearch: (val: string) => void
  trackerFilter: string
  setTrackerFilter: (val: string) => void
  statusFilter: string
  setStatusFilter: (val: string) => void
  priorityFilter: string
  setPriorityFilter: (val: string) => void
  assigneeFilter: string
  setAssigneeFilter: (val: string) => void
  statuses: { id: string; name: string; isCompleted: boolean }[]
  teamLeader?: { id: string; fullName: string; email: string } | null
  members: IProjectMember[]
}

/** Top filtering bar containing search input, quick filters, and query triggers. */
export function IssuesFilterToolbar({
  issueSearch,
  setIssueSearch,
  trackerFilter,
  setTrackerFilter,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  assigneeFilter,
  setAssigneeFilter,
  statuses,
  teamLeader,
  members,
}: IIssuesFilterToolbarProps) {
  const { t } = useLocale()
  const allLabel = t("project:ganttIssues.common.all")

  return (
    <PageCard className="p-4 flex flex-wrap gap-4 items-center justify-between">
      <div className="relative w-full lg:w-64">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          size="sm"
          placeholder={t("project:ganttIssues.issues.toolbar.searchPlaceholder")}
          value={issueSearch}
          onChange={(e) => {
            setIssueSearch(e.target.value)
          }}
          className="pl-11 border-border"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Tracker Filter */}
        <div className="flex items-center gap-1.5">
          <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {t("project:ganttIssues.issues.toolbar.trackerLabel")}
          </Label>
          <Select value={trackerFilter} onValueChange={setTrackerFilter}>
            <SelectTrigger size="sm" className="w-24 border-border bg-background">
              <SelectValue placeholder={allLabel} />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value={ALL_FILTER_VALUE}>{allLabel}</SelectItem>
              {TASK_TRACKERS.map((tr) => (
                <SelectItem key={tr} value={tr}>
                  {formatTracker(tr)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5">
          <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {t("project:ganttIssues.issues.toolbar.statusLabel")}
          </Label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger size="sm" className="w-28 border-border bg-background">
              <SelectValue placeholder={allLabel} />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value={ALL_FILTER_VALUE}>{allLabel}</SelectItem>
              {statuses.map((st) => (
                <SelectItem key={st.id} value={st.id}>
                  {st.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-1.5">
          <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {t("project:ganttIssues.issues.toolbar.priorityLabel")}
          </Label>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger size="sm" className="w-28 border-border bg-background">
              <SelectValue placeholder={allLabel} />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value={ALL_FILTER_VALUE}>{allLabel}</SelectItem>
              {TASK_PRIORITIES.map((pr) => (
                <SelectItem key={pr} value={pr}>
                  {formatPriority(pr)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Assignee Filter */}
        <div className="flex items-center gap-1.5">
          <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {t("project:ganttIssues.issues.toolbar.assigneeLabel")}
          </Label>
          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
            <SelectTrigger size="sm" className="w-32 border-border bg-background">
              <SelectValue placeholder={allLabel} />
            </SelectTrigger>
            <SelectContent className="rounded-xl bg-popover">
              <SelectItem value={ALL_FILTER_VALUE}>{allLabel}</SelectItem>
              {teamLeader && (
                <SelectItem value={teamLeader.id}>
                  {t("project:ganttIssues.common.teamLeaderSuffix", { name: teamLeader.fullName })}
                </SelectItem>
              )}
              {members.map((m) => (
                <SelectItem key={m.employeeId} value={m.employeeId}>
                  {m.employee?.fullName || t("project:ganttIssues.common.unknown")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </PageCard>
  )
}
