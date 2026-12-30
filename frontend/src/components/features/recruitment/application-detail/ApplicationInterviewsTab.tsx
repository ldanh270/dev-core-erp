import { PageCard, StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  INTERVIEW_FORMAT_LABELS,
  INTERVIEW_RESULT,
  INTERVIEW_RESULT_LABELS,
  INTERVIEW_ROUND_STATUS,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"
import type { IInterviewRound, IScorecard } from "@/types/recruitment.types"

import { format } from "date-fns"
import { Calendar, MapPin, Pencil, Plus, Star, Video } from "lucide-react"

/**
 * Presentational scorecard list component showing star ratings and feedback.
 */
function InterviewScorecardList({ scorecards }: { scorecards: IScorecard[] | undefined }) {
  const { t } = useLocale()

  return !scorecards || scorecards.length === 0 ? (
    <div className="mt-2 flex items-center justify-between border-t border-border/40 pt-2 text-xs italic text-muted-foreground">
      <span>{t("recruitment:candidatesKanban.applicationDetail.interviews.scorecards.empty")}</span>
    </div>
  ) : (
    <div className="mt-3 space-y-2 border-t border-border/40 pt-3">
      <div className="flex items-center justify-between text-xs font-bold text-foreground">
        <span>
          {t("recruitment:candidatesKanban.applicationDetail.interviews.scorecards.title", {
            count: scorecards.length,
          })}
        </span>
      </div>
      {scorecards.map((sc: IScorecard) => (
        <div
          key={sc.id}
          className="space-y-2 rounded-xl border border-border/50 bg-secondary/15 p-3.5 text-xs"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-foreground">
              {sc.evaluator?.fullName ??
                t(
                  "recruitment:candidatesKanban.applicationDetail.interviews.scorecards.evaluatorFallback",
                )}
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((val) => (
                <Star
                  key={val}
                  className={`size-3.5 ${val <= sc.overallRating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
                />
              ))}
            </div>
          </div>
          {sc.recommendation && (
            <Badge
              variant="outline"
              className="rounded-full border-primary/20 bg-primary/10 text-[10px] font-bold text-primary"
            >
              {t(
                "recruitment:candidatesKanban.applicationDetail.interviews.scorecards.recommendation",
                { value: sc.recommendation },
              )}
            </Badge>
          )}
          {sc.strengths && (
            <p className="text-xs text-foreground">
              <strong className="mb-0.5 block text-green-600 dark:text-green-400">
                {t(
                  "recruitment:candidatesKanban.applicationDetail.interviews.scorecards.strengths",
                )}
              </strong>{" "}
              {sc.strengths}
            </p>
          )}
          {sc.weaknesses && (
            <p className="text-xs text-foreground">
              <strong className="mb-0.5 block text-destructive">
                {t(
                  "recruitment:candidatesKanban.applicationDetail.interviews.scorecards.weaknesses",
                )}
              </strong>{" "}
              {sc.weaknesses}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

/**
 * Presentational card rendering details of a single scheduled interview round.
 */
function InterviewRoundCard({
  round,
  canManage,
  employees,
  onEditRound,
}: {
  round: IInterviewRound
  canManage: boolean
  employees: IEmployee[]
  onEditRound: (round: IInterviewRound) => void
}) {
  const { t } = useLocale()
  const assignedInterviewers =
    round.interviewers && round.interviewers.length > 0
      ? round.interviewers
      : ((round.interviewerIds || [])
          .map((empId) => employees.find((e) => e.id === empId))
          .filter(Boolean) as Array<{ id: string; fullName: string }>)

  const resultLabel = round.result
    ? (Reflect.get(INTERVIEW_RESULT_LABELS, round.result) as string | undefined)
    : undefined
  const formatLabel =
    (Reflect.get(INTERVIEW_FORMAT_LABELS, round.format) as string | undefined) ?? round.format

  const statusLabel =
    round.status === INTERVIEW_ROUND_STATUS.COMPLETED
      ? (resultLabel ??
        t("recruitment:candidatesKanban.applicationDetail.interviews.status.completedFallback"))
      : round.status === INTERVIEW_ROUND_STATUS.SCHEDULED
        ? t("recruitment:candidatesKanban.applicationDetail.interviews.status.upcoming")
        : round.status === INTERVIEW_ROUND_STATUS.CANCELLED
          ? t("recruitment:candidatesKanban.applicationDetail.interviews.status.cancelled")
          : t("recruitment:candidatesKanban.applicationDetail.interviews.status.notInterviewed")

  const statusVariant =
    round.result === INTERVIEW_RESULT.PASS
      ? "success"
      : round.result === INTERVIEW_RESULT.FAIL ||
          round.status === INTERVIEW_ROUND_STATUS.CANCELLED ||
          round.status === INTERVIEW_ROUND_STATUS.NO_SHOW
        ? "danger"
        : "info"

  return (
    <div className="space-y-4 rounded-2xl border border-border/60 bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="rounded-full border-primary/20 bg-primary/10 text-xs font-bold text-primary"
            >
              {t("recruitment:candidatesKanban.applicationDetail.interviews.roundBadge", {
                number: round.roundNumber,
              })}
            </Badge>
            <h4 className="text-base font-bold text-foreground">{round.title}</h4>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="size-3.5 text-primary" />
              <span>
                {round.scheduledAt
                  ? format(new Date(round.scheduledAt), "HH:mm, dd/MM/yyyy")
                  : t("recruitment:candidatesKanban.applicationDetail.interviews.unscheduled")}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {round.format === "VIDEO_CALL" ? (
                <Video className="size-3.5 text-blue-500" />
              ) : (
                <MapPin className="size-3.5 text-green-500" />
              )}
              <span>{formatLabel}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StatusPill label={statusLabel} variant={statusVariant} />
          {canManage && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                onEditRound(round)
              }}
              className="flex h-7 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-foreground shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-xs"
              title={t("recruitment:candidatesKanban.applicationDetail.interviews.editTooltip")}
            >
              <Pencil className="size-3 text-primary" />
              <span>
                {t("recruitment:candidatesKanban.applicationDetail.interviews.editButton")}
              </span>
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/40 pt-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationDetail.interviews.interviewersLabel")}
          </span>
          <div className="flex items-center gap-2">
            {assignedInterviewers.length > 0 ? (
              <>
                <div className="flex -space-x-1.5">
                  {assignedInterviewers.map((interviewer) => (
                    <div
                      key={interviewer.id}
                      className="flex size-7 items-center justify-center rounded-full border-2 border-background bg-primary/20 text-xs font-bold text-primary shadow-xs transition-transform hover:z-10 hover:scale-110"
                      title={interviewer.fullName}
                    >
                      {interviewer.fullName.charAt(0)}
                    </div>
                  ))}
                </div>
                <span className="text-xs font-bold text-foreground">
                  {assignedInterviewers.map((i) => i.fullName).join(", ")}
                </span>
              </>
            ) : (
              <span className="text-xs italic text-muted-foreground">
                {t("recruitment:candidatesKanban.applicationDetail.interviews.unassigned")}
              </span>
            )}
          </div>
        </div>
      </div>

      <InterviewScorecardList scorecards={round.scorecards} />
    </div>
  )
}

interface IApplicationInterviewsTabProps {
  interviews: IInterviewRound[]
  isLoadingInterviews: boolean
  canManage: boolean
  employees: IEmployee[]
  onScheduleInterview: () => void
  onEditRound: (round: IInterviewRound) => void
}

/**
 * Pure UI presentational tab presenting candidate interview rounds,
 * evaluator scorecards, feedback notes, and scheduling actions.
 */
export function ApplicationInterviewsTab({
  interviews,
  isLoadingInterviews,
  canManage,
  employees,
  onScheduleInterview,
  onEditRound,
}: IApplicationInterviewsTabProps) {
  const { t } = useLocale()

  return (
    <PageCard className="border border-border/60 p-6">
      <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
        <div>
          <h3 className="text-base font-bold text-foreground">
            {t("recruitment:candidatesKanban.applicationDetail.interviews.title")}
          </h3>
          <p className="text-xs text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationDetail.interviews.description")}
          </p>
        </div>
        {canManage && (
          <Button
            size="sm"
            onClick={onScheduleInterview}
            className="h-8 rounded-full text-xs shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <Plus className="mr-1.5 size-3.5" />
            {t("recruitment:candidatesKanban.applicationDetail.interviews.addRound")}
          </Button>
        )}
      </div>

      {isLoadingInterviews ? (
        <span className="text-sm text-muted-foreground">
          {t("recruitment:candidatesKanban.applicationDetail.interviews.loading")}
        </span>
      ) : interviews.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-dashed border-border/50 py-10 text-center">
          <p className="text-sm text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationDetail.interviews.empty")}
          </p>
          {canManage && (
            <Button
              size="sm"
              variant="outline"
              onClick={onScheduleInterview}
              className="rounded-full text-xs"
            >
              <Plus className="mr-1 size-3.5" />{" "}
              {t("recruitment:candidatesKanban.applicationDetail.interviews.addFirstRound")}
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {interviews.map((round: IInterviewRound) => (
            <InterviewRoundCard
              key={round.id}
              round={round}
              canManage={canManage}
              employees={employees}
              onEditRound={onEditRound}
            />
          ))}
        </div>
      )}
    </PageCard>
  )
}
