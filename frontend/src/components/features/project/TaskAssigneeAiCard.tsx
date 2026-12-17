import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import type { ITaskEstimateAiSuggestion } from "@/lib/api/task-estimate-ai.api"

import {
  Brain,
  Briefcase,
  Calendar,
  CheckCircle2,
  TrendingUp,
  UserCheck,
  UserPlus,
  XCircle,
} from "lucide-react"

/** Props for rendering a single AI-recommended assignee candidate card. */
export interface ITaskAssigneeAiCardProps {
  suggestion: ITaskEstimateAiSuggestion
  isFirst: boolean
  onSelect: () => void
}

const getScoreBadgeClass = (score: number): string => {
  if (score >= 80) {
    return "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900"
  }
  if (score >= 50) {
    return "text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900"
  }
  return "text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900"
}

const getWorkloadClass = (score: number): string => {
  if (score >= 80) return "text-emerald-600 dark:text-emerald-400 font-semibold"
  if (score >= 50) return "text-amber-600 dark:text-amber-400 font-semibold"
  return "text-rose-600 dark:text-rose-400 font-semibold"
}

/**
 * Presentational card showing an employee's AI match score, availability, and reasoning.
 *
 * @param props - Candidate suggestion data, top-rank flag, and selection handler.
 */
export function TaskAssigneeAiCard({ suggestion, isFirst, onSelect }: ITaskAssigneeAiCardProps) {
  const { t } = useLocale()

  return (
    <div
      className={`relative p-5 border rounded-2xl transition-all duration-300 hover:shadow-md bg-card/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isFirst ? "border-primary bg-primary/5 dark:bg-primary/5" : "border-border/60"
      }`}
    >
      {isFirst && (
        <div className="absolute -top-3 left-4 px-2 py-0.5 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center gap-1">
          <UserCheck className="h-3 w-3" />
          {t("project:tasksKanban.aiAssignee.recommendedBadge")}
        </div>
      )}

      <div className="flex-1 space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-secondary/80 flex items-center justify-center font-bold text-foreground text-sm uppercase">
            {suggestion.fullName.charAt(0)}
          </div>
          <div>
            <h4 className="font-bold text-foreground flex items-center gap-1.5">
              {suggestion.fullName}
              {suggestion.position && (
                <Badge
                  variant="outline"
                  className="text-[10px] py-0 px-2 font-normal flex items-center gap-1 border-border rounded-full"
                >
                  <Briefcase className="h-2.5 w-2.5" />
                  {suggestion.position}
                </Badge>
              )}
            </h4>

            <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1 font-medium">
                <TrendingUp className="h-3.5 w-3.5" />
                {t("project:tasksKanban.aiAssignee.workloadLabel")}{" "}
                <span className={getWorkloadClass(suggestion.workloadScore)}>
                  {suggestion.workloadScore}%
                </span>
              </span>
              <span className="flex items-center gap-1 font-medium">
                <Calendar className="h-3.5 w-3.5" />
                {t("project:tasksKanban.aiAssignee.scheduleLabel")}{" "}
                {suggestion.availabilityScore === 100 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                    <CheckCircle2 className="h-3 w-3" />{" "}
                    {t("project:tasksKanban.aiAssignee.available")}
                  </span>
                ) : (
                  <span className="text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-0.5">
                    <XCircle className="h-3 w-3" /> {t("project:tasksKanban.aiAssignee.onLeave")}
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-1 bg-background/50 dark:bg-background/20 p-3 rounded-xl border border-border/40">
          <div className="text-[11px] font-semibold uppercase text-primary tracking-wider mb-1 flex items-center gap-1">
            <Brain className="h-3 w-3" /> {t("project:tasksKanban.aiAssignee.aiReasoning")}
          </div>
          {suggestion.reasons.map((reason, idx) => (
            <p
              key={idx}
              className="text-xs text-muted-foreground pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-primary"
            >
              {reason}
            </p>
          ))}
        </div>
      </div>

      <div className="flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-3 sm:border-l border-border/40 sm:pl-6 min-w-[120px]">
        <div className="flex flex-col items-center">
          <div
            className={`px-3 py-1 rounded-full border text-xs font-bold ${getScoreBadgeClass(suggestion.finalScore)}`}
          >
            {t("project:tasksKanban.aiAssignee.matchScore", { score: suggestion.finalScore })}
          </div>
        </div>
        <Button
          size="sm"
          onClick={onSelect}
          className="rounded-full gap-1 w-full sm:w-auto"
          disabled={suggestion.availabilityScore === 0}
        >
          <UserPlus className="h-3.5 w-3.5" />
          {t("project:tasksKanban.aiAssignee.selectButton")}
        </Button>
      </div>
    </div>
  )
}
