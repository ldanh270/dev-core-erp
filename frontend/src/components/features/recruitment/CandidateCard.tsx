import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  INTERVIEW_ROUND_STATUS,
  RECRUITMENT_SOURCE_LABELS,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import { i18n } from "@/i18n"
import { routerNavigate } from "@/lib/router-navigator"
import type { IKanbanApplication, IRecruitmentPipelineStage } from "@/types/recruitment.types"
import { formatShortId } from "@/utils/formatters"

import type { DragEventHandler } from "react"

import { format } from "date-fns"
import { Calendar } from "lucide-react"

export interface ICandidateCardProps {
  application: IKanbanApplication
  stages: IRecruitmentPipelineStage[]
  canManageStages: boolean
  isMoving: boolean
  onMove: (stageId: string) => void
  isDragging: boolean
  draggable: boolean
  onClick?: () => void
  onDragStart: DragEventHandler
  onDragEnd: DragEventHandler
  onDragOver: DragEventHandler
  onDragLeave: DragEventHandler
  onDrop: DragEventHandler
}

/**
 * Pure UI presenter rendering a draggable Kanban candidate card with
 * interview round badges, scheduled times, and stage movement select controls.
 */
export function CandidateCard({
  application,
  stages,
  canManageStages,
  isMoving,
  onMove,
  isDragging,
  draggable,
  onClick,
  ...events
}: ICandidateCardProps) {
  const { t } = useLocale()
  const normalizedStageName = application.pipelineStage?.name?.toLowerCase() ?? ""
  const viInterviewKeyword = i18n
    .t("recruitment:candidatesKanban.applicationDetail.pipeline.fallbackStages.interviewing", {
      lng: "vi",
    })
    .toLowerCase()
  const isInterviewStage =
    normalizedStageName.includes(viInterviewKeyword) || normalizedStageName.includes("interview")
  const latestRound = application.interviewRounds?.[application.interviewRounds.length - 1]
  const completedRounds =
    application.interviewRounds?.filter(
      (round) => round.status === INTERVIEW_ROUND_STATUS.COMPLETED,
    ).length ?? 0
  const sourceLabel =
    (Reflect.get(RECRUITMENT_SOURCE_LABELS, application.source) as string | undefined) ??
    application.source
  const latestRoundResult = latestRound?.result?.toLowerCase()
  const latestRoundStatusLabel = latestRound
    ? latestRoundResult === "pass"
      ? t("recruitment:candidatesKanban.kanban.card.statusPass")
      : latestRoundResult === "fail"
        ? t("recruitment:candidatesKanban.kanban.card.statusFail")
        : latestRound.status === INTERVIEW_ROUND_STATUS.COMPLETED
          ? t("recruitment:candidatesKanban.kanban.card.statusCompleted")
          : t("recruitment:candidatesKanban.kanban.card.statusPending")
    : ""

  return (
    <div
      draggable={draggable}
      onClick={onClick}
      {...events}
      className={`group/card space-y-3 rounded-xl border border-border/80 bg-card p-3.5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md ${draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"} ${isDragging ? "scale-[0.98] opacity-40" : ""}`}
    >
      <div className="flex items-center justify-between gap-2">
        <Badge
          variant="outline"
          className="rounded-full px-1.5 py-0 text-[9px] font-bold uppercase"
        >
          {sourceLabel}
        </Badge>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            routerNavigate(`/recruitment/applications/${application.id}?tab=interviews`)
          }}
          className="transition-transform hover:scale-105 focus:outline-none"
          title={t("recruitment:candidatesKanban.kanban.card.viewInterviewsTooltip")}
        >
          <Badge
            variant="outline"
            className={`rounded-full px-2 py-0 text-[9px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              latestRoundResult === "pass"
                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20"
                : isInterviewStage
                  ? "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
                  : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
            }`}
          >
            <Calendar className="size-2.5" />
            {latestRound
              ? t("recruitment:candidatesKanban.kanban.card.roundStatus", {
                  number: latestRound.roundNumber,
                  status: latestRoundStatusLabel,
                })
              : t("recruitment:candidatesKanban.kanban.card.completedRounds", {
                  count: completedRounds,
                })}
          </Badge>
        </button>
      </div>

      <div>
        <p className="line-clamp-2 text-xs font-bold text-foreground transition-colors group-hover/card:text-primary">
          {application.candidate.fullName}
        </p>
        <p className="mt-1 truncate text-[10px] text-muted-foreground">
          {application.candidate.email}
        </p>
      </div>

      {isInterviewStage && latestRound && (
        <div className="rounded-lg bg-secondary/35 p-2 text-[10px] space-y-1 border border-border/40">
          <div className="flex items-center justify-between font-medium text-foreground">
            <span className="truncate font-semibold">{latestRound.title}</span>
            <span className="font-mono text-muted-foreground shrink-0 ml-1">
              {latestRound.scheduledAt
                ? format(new Date(latestRound.scheduledAt), "HH:mm, dd/MM")
                : t("recruitment:candidatesKanban.kanban.card.unscheduled")}
            </span>
          </div>
          {latestRound.interviewers && latestRound.interviewers.length > 0 && (
            <div className="flex items-center gap-1 text-muted-foreground truncate">
              <span>{t("recruitment:candidatesKanban.kanban.card.interviewerShort")}</span>
              <span className="font-semibold text-foreground truncate">
                {latestRound.interviewers.map((i: { fullName: string }) => i.fullName).join(", ")}
              </span>
            </div>
          )}
        </div>
      )}

      {canManageStages && (
        <div
          className="relative"
          onPointerDown={(event) => {
            event.stopPropagation()
          }}
          onClick={(event) => {
            event.stopPropagation()
          }}
        >
          <Label className="sr-only" htmlFor={`move-stage-${application.id}`}>
            {t("recruitment:candidatesKanban.kanban.card.moveStageAria", {
              name: application.candidate.fullName,
            })}
          </Label>
          <Select
            value={application.pipelineStage?.id ?? ""}
            onValueChange={onMove}
            disabled={isMoving}
          >
            <SelectTrigger id={`move-stage-${application.id}`} className="h-9 rounded-full text-xs">
              <SelectValue
                placeholder={t("recruitment:candidatesKanban.kanban.card.moveStagePlaceholder")}
              />
            </SelectTrigger>
            <SelectContent>
              {stages.map((stage) => (
                <SelectItem key={stage.id} value={stage.id}>
                  {stage.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-border/40 pt-2 text-[10px]">
        <span className="font-mono font-semibold text-muted-foreground/80">
          {formatShortId(application.id)}
        </span>
        <span className="truncate font-semibold text-foreground">
          {application.assignedTo?.fullName ??
            t("recruitment:candidatesKanban.kanban.card.unassigned")}
        </span>
      </div>
    </div>
  )
}
