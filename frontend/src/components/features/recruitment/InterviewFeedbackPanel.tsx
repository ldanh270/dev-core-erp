import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetFooter } from "@/components/ui/sheet"
import {
  type InterviewRecommendation,
  useInterviewFeedbackForm,
} from "@/hooks/recruitment/use-interview-feedback-form"
import { useLocale } from "@/hooks/use-locale"
import type { IInterviewRound } from "@/types/recruitment.types"

import { InterviewCandidateHeader } from "./InterviewCandidateHeader"
import { InterviewFeedbackFields } from "./InterviewFeedbackFields"

export type { InterviewRecommendation }

/** Props for the interview feedback slide-over panel. */
export interface IInterviewFeedbackPanelProps {
  interview: IInterviewRound | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Renders the slide-over feedback panel for interviewers.
 * UI only; scorecard loading and submission live in `useInterviewFeedbackForm`.
 *
 * @param props - Active interview round, drawer open state, and visibility callback.
 */
export function InterviewFeedbackPanel({
  interview,
  open,
  onOpenChange,
}: IInterviewFeedbackPanelProps) {
  const { t } = useLocale()
  const {
    existingScorecard,
    rating,
    setRating,
    strengths,
    setStrengths,
    weaknesses,
    setWeaknesses,
    recommendation,
    setRecommendation,
    isPending,
    handleSubmit,
  } = useInterviewFeedbackForm({ interview, open, onOpenChange })

  return !interview ? null : (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col p-0 sm:max-w-xl">
        <InterviewCandidateHeader interview={interview} />

        <ScrollArea className="flex-1">
          <InterviewFeedbackFields
            rating={rating}
            setRating={setRating}
            strengths={strengths}
            setStrengths={setStrengths}
            weaknesses={weaknesses}
            setWeaknesses={setWeaknesses}
            recommendation={recommendation}
            setRecommendation={setRecommendation}
          />
        </ScrollArea>

        <SheetFooter className="border-t border-border/40 p-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-full">
            {t("recruitment:interviewsOffers.common.cancel")}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={rating === 0 || isPending}
            className="rounded-full"
          >
            {isPending
              ? t("recruitment:interviewsOffers.common.saving")
              : existingScorecard
                ? t("recruitment:interviewsOffers.feedback.updateAction")
                : t("recruitment:interviewsOffers.feedback.submitAction")}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
