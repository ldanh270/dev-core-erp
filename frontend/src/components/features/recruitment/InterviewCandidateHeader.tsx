import { Button } from "@/components/ui/button"
import { SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useLocale } from "@/hooks/use-locale"
import type { IInterviewRound } from "@/types/recruitment.types"

import { ExternalLink } from "lucide-react"
import { Link } from "react-router-dom"

/** Props for the interview feedback candidate summary header. */
export interface IInterviewCandidateHeaderProps {
  interview: IInterviewRound
}

/**
 * Displays the interview round metadata and candidate profile card inside the feedback sheet header.
 *
 * @param props - Interview round entity containing candidate and requisition details.
 */
export function InterviewCandidateHeader({ interview }: IInterviewCandidateHeaderProps) {
  const { t } = useLocale()

  return (
    <SheetHeader className="border-b border-border/40 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <SheetTitle className="text-lg font-bold">
            {t("recruitment:interviewsOffers.feedback.sheetTitle")}
          </SheetTitle>
          <p className="text-sm text-muted-foreground">
            {t("recruitment:interviewsOffers.feedback.roundSubtitle", {
              title: interview.title,
              round: interview.roundNumber,
            })}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-8 rounded-full text-xs font-semibold"
          asChild
        >
          <Link to={`/recruitment/applications/${interview.applicationId}`}>
            <ExternalLink className="mr-1.5 size-3" />
            {t("recruitment:interviewsOffers.feedback.detailsButton")}
          </Link>
        </Button>
      </div>

      <div className="mt-4 flex items-center gap-4 rounded-xl border border-border/50 bg-secondary/20 p-3">
        <div className="flex size-10 items-center justify-center rounded-xl border border-border/50 bg-primary/10 font-bold text-primary overflow-hidden shrink-0">
          {interview.application?.candidate?.avatarUrl ? (
            <img
              src={interview.application.candidate.avatarUrl}
              alt={
                interview.application.candidate.fullName ??
                t("recruitment:interviewsOffers.common.candidateFallback")
              }
              className="size-full object-cover"
            />
          ) : (
            (interview.application?.candidate?.fullName?.charAt(0).toUpperCase() ?? "U")
          )}
        </div>
        <div className="space-y-0.5">
          <p className="text-sm font-bold">{interview.application?.candidate?.fullName}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{interview.application?.requisition?.title}</span>
          </div>
        </div>
      </div>
    </SheetHeader>
  )
}
