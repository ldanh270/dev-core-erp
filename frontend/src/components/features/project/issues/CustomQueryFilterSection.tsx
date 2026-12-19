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

import type { ReactNode } from "react"

import { formatPriority, formatTracker } from "./COLUMN_METADATA"

interface IFilterOption {
  value: string
  label: string
}

interface ICustomQueryFilterRowProps {
  label: string
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  value: string
  onValueChange: (value: string) => void
  options?: IFilterOption[]
  children?: ReactNode
}

function CustomQueryFilterRow({
  label,
  enabled,
  onEnabledChange,
  value,
  onValueChange,
  options,
  children,
}: ICustomQueryFilterRowProps) {
  return (
    <div className="flex items-center gap-4 py-1">
      <label className="flex items-center gap-2 text-xs font-semibold w-32 shrink-0">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => {
            onEnabledChange(e.target.checked)
          }}
          className="rounded border-border size-3.5"
        />
        {label}
      </label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="w-44 h-8 text-xs border-border rounded-full bg-background">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-xl bg-popover">
          {children ||
            options?.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>
    </div>
  )
}

interface ICustomQueryFilterSectionProps {
  newQueryFilters: {
    status: { enabled: boolean; value: string }
    tracker: { enabled: boolean; value: string }
    priority: { enabled: boolean; value: string }
    assignee: { enabled: boolean; value: string }
    createdBy: { enabled: boolean; value: string }
  }
  setNewQueryFilters: React.Dispatch<
    React.SetStateAction<{
      status: { enabled: boolean; value: string }
      tracker: { enabled: boolean; value: string }
      priority: { enabled: boolean; value: string }
      assignee: { enabled: boolean; value: string }
      createdBy: { enabled: boolean; value: string }
    }>
  >
  statuses: { id: string; name: string; isCompleted: boolean }[]
  teamLeader?: { id: string; fullName: string; email: string } | null
  members: IProjectMember[]
}

/** Filter builder form section for adding constraints to custom queries. */
export function CustomQueryFilterSection({
  newQueryFilters,
  setNewQueryFilters,
  statuses,
  teamLeader,
  members,
}: ICustomQueryFilterSectionProps) {
  const { t } = useLocale()

  const updateFilter = (
    key: "status" | "tracker" | "priority" | "assignee" | "createdBy",
    field: "enabled" | "value",
    val: boolean | string,
  ) => {
    setNewQueryFilters((prev) => {
      switch (key) {
        case "status":
          return { ...prev, status: { ...prev.status, [field]: val } }
        case "tracker":
          return { ...prev, tracker: { ...prev.tracker, [field]: val } }
        case "priority":
          return { ...prev, priority: { ...prev.priority, [field]: val } }
        case "assignee":
          return { ...prev, assignee: { ...prev.assignee, [field]: val } }
        case "createdBy":
          return { ...prev, createdBy: { ...prev.createdBy, [field]: val } }
      }
    })
  }

  return (
    <div className="space-y-2 border-t border-border pt-3">
      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
        {t("project:ganttIssues.issues.createQueryDialog.filtersHeading")}
      </span>

      <div className="flex flex-col gap-2 pt-1">
        {/* Status filter */}
        <CustomQueryFilterRow
          label={t("project:ganttIssues.issues.columns.status")}
          enabled={newQueryFilters.status.enabled}
          onEnabledChange={(checked) => {
            updateFilter("status", "enabled", checked)
          }}
          value={newQueryFilters.status.value}
          onValueChange={(val) => {
            updateFilter("status", "value", val)
          }}
        >
          <SelectItem value="open">
            {t("project:ganttIssues.issues.createQueryDialog.statusOpen")}
          </SelectItem>
          <SelectItem value="all">{t("project:ganttIssues.common.allLower")}</SelectItem>
          <SelectItem value="closed">
            {t("project:ganttIssues.issues.createQueryDialog.statusClosed")}
          </SelectItem>
          {statuses.map((st) => (
            <SelectItem key={st.id} value={st.id}>
              {st.name}
            </SelectItem>
          ))}
        </CustomQueryFilterRow>

        {/* Tracker filter */}
        <CustomQueryFilterRow
          label={t("project:ganttIssues.issues.columns.tracker")}
          enabled={newQueryFilters.tracker.enabled}
          onEnabledChange={(checked) => {
            updateFilter("tracker", "enabled", checked)
          }}
          value={newQueryFilters.tracker.value}
          onValueChange={(val) => {
            updateFilter("tracker", "value", val)
          }}
          options={[
            { value: "all", label: t("project:ganttIssues.common.allLower") },
            ...TASK_TRACKERS.map((tr) => ({ value: tr, label: formatTracker(tr) })),
          ]}
        />

        {/* Priority filter */}
        <CustomQueryFilterRow
          label={t("project:ganttIssues.issues.columns.priority")}
          enabled={newQueryFilters.priority.enabled}
          onEnabledChange={(checked) => {
            updateFilter("priority", "enabled", checked)
          }}
          value={newQueryFilters.priority.value}
          onValueChange={(val) => {
            updateFilter("priority", "value", val)
          }}
          options={[
            { value: "all", label: t("project:ganttIssues.common.allLower") },
            ...TASK_PRIORITIES.map((pr) => ({ value: pr, label: formatPriority(pr) })),
          ]}
        />

        {/* Assignee filter */}
        <CustomQueryFilterRow
          label={t("project:ganttIssues.issues.columns.assignee")}
          enabled={newQueryFilters.assignee.enabled}
          onEnabledChange={(checked) => {
            updateFilter("assignee", "enabled", checked)
          }}
          value={newQueryFilters.assignee.value}
          onValueChange={(val) => {
            updateFilter("assignee", "value", val)
          }}
        >
          <SelectItem value="all">{t("project:ganttIssues.common.allLower")}</SelectItem>
          <SelectItem value="me">
            {t("project:ganttIssues.issues.createQueryDialog.meAssignee")}
          </SelectItem>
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
        </CustomQueryFilterRow>

        {/* CreatedBy filter */}
        <CustomQueryFilterRow
          label={t("project:ganttIssues.issues.columns.author")}
          enabled={newQueryFilters.createdBy.enabled}
          onEnabledChange={(checked) => {
            updateFilter("createdBy", "enabled", checked)
          }}
          value={newQueryFilters.createdBy.value}
          onValueChange={(val) => {
            updateFilter("createdBy", "value", val)
          }}
        >
          <SelectItem value="all">{t("project:ganttIssues.common.allLower")}</SelectItem>
          <SelectItem value="me">
            {t("project:ganttIssues.issues.createQueryDialog.meAuthor")}
          </SelectItem>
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
        </CustomQueryFilterRow>
      </div>
    </div>
  )
}
