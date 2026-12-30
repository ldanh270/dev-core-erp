import { PageCard } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import {
  APPLICATION_STATUS_LABELS,
  INTERVIEW_RESULT,
  RECRUITMENT_APPLICATION_STATUS,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import { i18n } from "@/i18n"
import type {
  IInterviewRound,
  IRecruitmentApplication,
  IRecruitmentPipelineStage,
} from "@/types/recruitment.types"

import { format } from "date-fns"
import { CheckCircle2, Star } from "lucide-react"

interface IPipelineStageItem {
  id: string
  name: string
  isCompleted?: boolean
}

interface IApplicationPipelineStepperProps {
  application: IRecruitmentApplication
  dynamicStages: IRecruitmentPipelineStage[]
  interviews: IInterviewRound[]
}

/**
 * Pure UI presentational stepper visualizing applicant progression
 * across pipeline stages with progress indicators and interview badges.
 */
export function ApplicationPipelineStepper({
  application,
  dynamicStages,
  interviews,
}: IApplicationPipelineStepperProps) {
  const { t } = useLocale()
  const fallbackStages: IPipelineStageItem[] = [
    {
      id: "new",
      name: t("recruitment:candidatesKanban.applicationDetail.pipeline.fallbackStages.applied"),
    },
    {
      id: "reviewing",
      name: t("recruitment:candidatesKanban.applicationDetail.pipeline.fallbackStages.screening"),
    },
    {
      id: "interviewing",
      name: t(
        "recruitment:candidatesKanban.applicationDetail.pipeline.fallbackStages.interviewing",
      ),
    },
    {
      id: "offer_sent",
      name: t("recruitment:candidatesKanban.applicationDetail.pipeline.fallbackStages.offerSent"),
    },
    {
      id: "hired",
      name: t("recruitment:candidatesKanban.applicationDetail.pipeline.fallbackStages.hired"),
    },
  ]

  const stagesList: IPipelineStageItem[] = dynamicStages.length > 0 ? dynamicStages : fallbackStages

  const currentStageId =
    (application as { pipelineStageId?: string }).pipelineStageId || application.pipelineStage?.id
  const currentStageIndex = stagesList.findIndex(
    (s: IPipelineStageItem) =>
      s.id === currentStageId || s.name === application.pipelineStage?.name,
  )
  const activeIdx = currentStageIndex >= 0 ? currentStageIndex : 0

  const currentStatusLabel =
    application.pipelineStage?.name ??
    (Reflect.get(APPLICATION_STATUS_LABELS, application.status) as string | undefined) ??
    application.status

  return (
    <PageCard className="border border-border/60 p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-primary" />
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationDetail.pipeline.title", {
              count: stagesList.length,
            })}
          </span>
        </div>
        <Badge
          variant="outline"
          className="rounded-full border-primary/20 bg-primary/10 text-xs font-bold text-primary"
        >
          {t("recruitment:candidatesKanban.applicationDetail.pipeline.currentStatus", {
            status: currentStatusLabel,
          })}
        </Badge>
      </div>

      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
        {stagesList.map((stg: IPipelineStageItem, idx: number) => {
          const isCurrent = idx === activeIdx
          const isPast =
            idx < activeIdx || application.status === RECRUITMENT_APPLICATION_STATUS.HIRED

          const normalizedStageName = stg.name.toLowerCase()
          const viInterviewKeyword = i18n
            .t(
              "recruitment:candidatesKanban.applicationDetail.pipeline.fallbackStages.interviewing",
              { lng: "vi" },
            )
            .toLowerCase()
          const isInterviewNamedStage =
            normalizedStageName.includes("interview") ||
            normalizedStageName.includes(viInterviewKeyword)

          const linkedRound = interviews.find(
            (r) =>
              r.title.toLowerCase().includes(normalizedStageName) ||
              normalizedStageName.includes(r.title.toLowerCase()) ||
              (isInterviewNamedStage && r.roundNumber === idx - 1),
          )

          return (
            <div key={stg.id || idx} className="flex min-w-35 flex-1 items-center gap-2">
              <div
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${
                  isPast
                    ? "bg-emerald-500 text-white shadow-xs"
                    : isCurrent
                      ? "bg-primary text-primary-foreground shadow-sm ring-4 ring-primary/20"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {isPast ? <CheckCircle2 className="size-4" /> : idx + 1}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-xs font-semibold ${isCurrent ? "font-bold text-primary" : "text-foreground"}`}
                >
                  {stg.name}
                </p>

                {linkedRound ? (
                  <div className="mt-0.5 flex items-center gap-1">
                    {linkedRound.result === INTERVIEW_RESULT.PASS ? (
                      <Badge
                        variant="outline"
                        className="rounded-full border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0 text-[9px] font-bold text-emerald-600"
                      >
                        {t("recruitment:candidatesKanban.applicationDetail.pipeline.roundPassed")}
                      </Badge>
                    ) : linkedRound.result === INTERVIEW_RESULT.FAIL ? (
                      <Badge
                        variant="outline"
                        className="rounded-full border-destructive/30 bg-destructive/10 px-1.5 py-0 text-[9px] font-bold text-destructive"
                      >
                        {t("recruitment:candidatesKanban.applicationDetail.pipeline.roundFailed")}
                      </Badge>
                    ) : linkedRound.scorecards && linkedRound.scorecards.length > 0 ? (
                      <Badge
                        variant="outline"
                        className="flex items-center gap-0.5 rounded-full border-amber-500/30 bg-amber-500/10 px-1.5 py-0 text-[9px] font-bold text-amber-600"
                      >
                        <Star className="size-2.5 fill-amber-500 text-amber-500" />
                        {t(
                          "recruitment:candidatesKanban.applicationDetail.pipeline.scorecardCount",
                          { count: linkedRound.scorecards.length },
                        )}
                      </Badge>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">
                        {linkedRound.scheduledAt
                          ? format(new Date(linkedRound.scheduledAt), "dd/MM")
                          : t(
                              "recruitment:candidatesKanban.applicationDetail.pipeline.awaitingInterview",
                            )}
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-[10px] text-muted-foreground">
                    {isPast
                      ? t("recruitment:candidatesKanban.applicationDetail.pipeline.stageCompleted")
                      : isCurrent
                        ? t("recruitment:candidatesKanban.applicationDetail.pipeline.stageCurrent")
                        : t("recruitment:candidatesKanban.applicationDetail.pipeline.stagePending")}
                  </p>
                )}
              </div>
              {idx < stagesList.length - 1 && (
                <div
                  className={`h-0.5 flex-1 rounded-full ${isPast ? "bg-emerald-500" : "bg-muted/60"}`}
                />
              )}
            </div>
          )
        })}
      </div>
    </PageCard>
  )
}
