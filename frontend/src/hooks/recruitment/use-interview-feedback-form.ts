import { useLocale } from "@/hooks/use-locale"
import { interviewApi, scorecardApi } from "@/lib/api/recruitment.api"
import { toast } from "@/lib/toast"
import type { IInterviewRound, IScorecard } from "@/types/recruitment.types"
import { extractErrorMessage } from "@/utils/error-helper"

import { useCallback, useEffect, useState } from "react"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

/** Hiring recommendation values submitted on an interview scorecard. */
export type InterviewRecommendation = "hire" | "strong_hire" | "no_hire" | "strong_no_hire"

/** Options for the interview feedback form state hook. */
export interface IUseInterviewFeedbackFormOptions {
  interview: IInterviewRound | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Manages scorecard loading, form state, and feedback submission for `InterviewFeedbackPanel`.
 *
 * @param options - Active interview round, drawer open flag, and visibility callback.
 * @returns Scorecard fields, setters, pending flag, and submit handler.
 */
export function useInterviewFeedbackForm({
  interview,
  open,
  onOpenChange,
}: IUseInterviewFeedbackFormOptions) {
  const { t } = useLocale()
  const queryClient = useQueryClient()
  const [existingScorecard, setExistingScorecard] = useState<IScorecard | null>(null)
  const [rating, setRating] = useState<number>(0)
  const [strengths, setStrengths] = useState("")
  const [weaknesses, setWeaknesses] = useState("")
  const [recommendation, setRecommendation] = useState<InterviewRecommendation>("hire")

  const { data: scorecards = [] } = useQuery({
    queryKey: ["recruitment", "interview-scorecards", interview?.id],
    queryFn: () => (interview ? scorecardApi.listByInterview(interview.id) : Promise.resolve([])),
    enabled: Boolean(interview?.id) && open,
  })

  useEffect(() => {
    if (open && interview) {
      const myScorecard = scorecards[0] ?? interview.scorecards?.[0] ?? null
      if (myScorecard) {
        setExistingScorecard(myScorecard)
        setRating(myScorecard.overallRating ?? 0)
        setStrengths(myScorecard.strengths ?? "")
        setWeaknesses(myScorecard.weaknesses ?? "")
        setRecommendation(myScorecard.recommendation as InterviewRecommendation)
      } else {
        setExistingScorecard(null)
        setRating(0)
        setStrengths("")
        setWeaknesses("")
        setRecommendation("hire")
      }
    }
  }, [open, interview, scorecards])

  const submitScorecardMutation = useMutation({
    mutationFn: async () => {
      if (!interview) return

      if (existingScorecard) {
        await scorecardApi.update(existingScorecard.id, {
          overallRating: rating,
          strengths,
          weaknesses,
          recommendation,
        })
      } else {
        await scorecardApi.create({
          interviewId: interview.id,
          overallRating: rating,
          strengths,
          weaknesses,
          recommendation,
        })
      }

      const result = recommendation.includes("no") ? "fail" : "pass"
      await interviewApi.complete(interview.id, {
        result,
        feedback: t("recruitment:interviewsOffers.feedback.defaultCompleteFeedback"),
      })
    },
    onSuccess: () => {
      toast.success(
        existingScorecard
          ? t("recruitment:interviewsOffers.feedback.updateSuccess")
          : t("recruitment:interviewsOffers.feedback.submitSuccess"),
      )
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "upcoming-interviews"] })
      void queryClient.invalidateQueries({
        queryKey: ["recruitment", "interview-scorecards", interview?.id],
      })
      void queryClient.invalidateQueries({
        queryKey: ["recruitment", "application", interview?.applicationId],
      })
      void queryClient.invalidateQueries({
        queryKey: ["recruitment", "application-interviews", interview?.applicationId],
      })
      onOpenChange(false)
    },
    onError: (error: unknown) => {
      toast.error(extractErrorMessage(error))
    },
  })

  const handleSubmit = useCallback(() => {
    submitScorecardMutation.mutate()
  }, [submitScorecardMutation])

  return {
    existingScorecard,
    rating,
    setRating,
    strengths,
    setStrengths,
    weaknesses,
    setWeaknesses,
    recommendation,
    setRecommendation,
    isPending: submitScorecardMutation.isPending,
    handleSubmit,
  }
}
