import { StatusPill } from "@/components/common/StatusPill"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  INTERVIEW_FORMAT,
  INTERVIEW_FORMAT_LABELS,
  INTERVIEW_RESULT,
  INTERVIEW_RESULT_LABELS,
  INTERVIEW_ROUND_STATUS,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IInterviewRound } from "@/types/recruitment.types"

import { format } from "date-fns"
import { Calendar, MapPin, Plus, Video } from "lucide-react"
import { Link } from "react-router-dom"

/** Props contract for `ApplicationPanelInterviewsTab`. */
export interface IApplicationPanelInterviewsTabProps {
  applicationId: string
  interviews: IInterviewRound[]
  isLoading: boolean
  canManageInterviews?: boolean
}

/**
 * Renders the list of scheduled and completed interview rounds for a candidate
 * application inside `ApplicationDetailPanel`.
 *
 * @param props - Application ID, interview round list, loading state, and RBAC permission flag (`IApplicationPanelInterviewsTabProps`).
 */
export function ApplicationPanelInterviewsTab({
  applicationId,
  interviews,
  isLoading,
  canManageInterviews,
}: IApplicationPanelInterviewsTabProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          {t("recruitment:candidatesKanban.applicationPanel.interviews.title")}
        </h3>
        {canManageInterviews && (
          <Button
            size="sm"
            variant="outline"
            className="h-8 rounded-full text-xs font-semibold"
            asChild
          >
            <Link
              to={`/recruitment/applications/${applicationId}?tab=interviews&createInterview=1`}
            >
              <Plus className="mr-1.5 size-3" />
              {t("recruitment:candidatesKanban.applicationPanel.interviews.addRound")}
            </Link>
          </Button>
        )}
      </div>

      {isLoading ? (
        <span className="text-sm text-muted-foreground">
          {t("recruitment:candidatesKanban.applicationPanel.interviews.loading")}
        </span>
      ) : interviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/50 py-8 text-center">
          <p className="text-sm text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationPanel.interviews.empty")}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {interviews.map((interview) => {
            const formatLabel =
              (Reflect.get(INTERVIEW_FORMAT_LABELS, interview.format) as string | undefined) ??
              interview.format
            const resultLabel = interview.result
              ? (Reflect.get(INTERVIEW_RESULT_LABELS, interview.result) as string | undefined)
              : undefined

            return (
              <div
                key={interview.id}
                className="rounded-xl border border-border/60 bg-card p-4 transition-colors hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="rounded-full bg-secondary/50">
                        {t("recruitment:candidatesKanban.applicationPanel.interviews.roundBadge", {
                          number: interview.roundNumber,
                        })}
                      </Badge>
                      <h4 className="font-semibold">{interview.title}</h4>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="size-3.5" />
                        <span>
                          {interview.scheduledAt
                            ? format(new Date(interview.scheduledAt), "HH:mm, dd/MM/yyyy")
                            : t(
                                "recruitment:candidatesKanban.applicationPanel.interviews.unscheduled",
                              )}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {interview.format === INTERVIEW_FORMAT.VIDEO_CALL ? (
                          <Video className="size-3.5" />
                        ) : (
                          <MapPin className="size-3.5" />
                        )}
                        <span>{formatLabel}</span>
                      </div>
                    </div>
                  </div>
                  <StatusPill
                    label={
                      interview.status === INTERVIEW_ROUND_STATUS.COMPLETED
                        ? (resultLabel ??
                          t(
                            "recruitment:candidatesKanban.applicationPanel.interviews.status.completedFallback",
                          ))
                        : interview.status === INTERVIEW_ROUND_STATUS.SCHEDULED
                          ? t(
                              "recruitment:candidatesKanban.applicationPanel.interviews.status.scheduled",
                            )
                          : interview.status === INTERVIEW_ROUND_STATUS.CANCELLED
                            ? t(
                                "recruitment:candidatesKanban.applicationPanel.interviews.status.cancelled",
                              )
                            : t(
                                "recruitment:candidatesKanban.applicationPanel.interviews.status.noShow",
                              )
                    }
                    variant={
                      interview.result === INTERVIEW_RESULT.PASS
                        ? "success"
                        : interview.result === INTERVIEW_RESULT.FAIL ||
                            interview.status === INTERVIEW_ROUND_STATUS.CANCELLED ||
                            interview.status === INTERVIEW_ROUND_STATUS.NO_SHOW
                          ? "danger"
                          : "neutral"
                    }
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
