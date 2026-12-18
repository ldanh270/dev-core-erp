import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { InterviewRecommendation } from "@/hooks/recruitment/use-interview-feedback-form"
import { useLocale } from "@/hooks/use-locale"

import { Star } from "lucide-react"

const RATING_VALUES = [1, 2, 3, 4, 5] as const

const RECOMMENDATION_OPTIONS = [
  {
    value: "strong_hire",
    labelKey: "recruitment:interviewsOffers.feedback.recommendations.strongHireLabel",
    descKey: "recruitment:interviewsOffers.feedback.recommendations.strongHireDesc",
  },
  {
    value: "hire",
    labelKey: "recruitment:interviewsOffers.feedback.recommendations.hireLabel",
    descKey: "recruitment:interviewsOffers.feedback.recommendations.hireDesc",
  },
  {
    value: "no_hire",
    labelKey: "recruitment:interviewsOffers.feedback.recommendations.noHireLabel",
    descKey: "recruitment:interviewsOffers.feedback.recommendations.noHireDesc",
  },
  {
    value: "strong_no_hire",
    labelKey: "recruitment:interviewsOffers.feedback.recommendations.strongNoHireLabel",
    descKey: "recruitment:interviewsOffers.feedback.recommendations.strongNoHireDesc",
  },
] as const

/** Props for the interview scorecard rating and notes fields. */
export interface IInterviewFeedbackFieldsProps {
  rating: number
  setRating: (value: number) => void
  strengths: string
  setStrengths: (value: string) => void
  weaknesses: string
  setWeaknesses: (value: string) => void
  recommendation: InterviewRecommendation
  setRecommendation: (value: InterviewRecommendation) => void
}

/**
 * Presentational form fields for rating, strengths, weaknesses, and hiring recommendation.
 *
 * @param props - Controlled field values and change callbacks.
 */
export function InterviewFeedbackFields({
  rating,
  setRating,
  strengths,
  setStrengths,
  weaknesses,
  setWeaknesses,
  recommendation,
  setRecommendation,
}: IInterviewFeedbackFieldsProps) {
  const { t } = useLocale()

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-3">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t("recruitment:interviewsOffers.feedback.overallRatingLabel")}{" "}
          <span className="text-destructive">*</span>
        </Label>
        <div className="flex gap-2">
          {RATING_VALUES.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              className="group rounded-full p-1 transition-transform hover:scale-110"
            >
              <Star
                className={`size-8 ${
                  value <= rating
                    ? "fill-primary text-primary"
                    : "text-muted-foreground/30 group-hover:text-primary/50"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t("recruitment:interviewsOffers.feedback.strengthsLabel")}
        </Label>
        <Textarea
          placeholder={t("recruitment:interviewsOffers.feedback.strengthsPlaceholder")}
          className="min-h-[100px] resize-none rounded-xl"
          value={strengths}
          onChange={(event) => setStrengths(event.target.value)}
        />
      </div>

      <div className="space-y-3">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t("recruitment:interviewsOffers.feedback.weaknessesLabel")}
        </Label>
        <Textarea
          placeholder={t("recruitment:interviewsOffers.feedback.weaknessesPlaceholder")}
          className="min-h-[100px] resize-none rounded-xl"
          value={weaknesses}
          onChange={(event) => setWeaknesses(event.target.value)}
        />
      </div>

      <div className="space-y-3">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t("recruitment:interviewsOffers.feedback.recommendationLabel")}
        </Label>
        <div className="grid gap-3 sm:grid-cols-2">
          {RECOMMENDATION_OPTIONS.map((option) => {
            const isChecked = recommendation === option.value
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setRecommendation(option.value)}
                className={`flex flex-col text-left rounded-xl border p-4 transition-all ${
                  isChecked
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border/50 bg-card hover:bg-secondary/30"
                }`}
              >
                <span className="font-semibold text-sm">{t(option.labelKey)}</span>
                <span className="mt-1 text-[10px] text-muted-foreground">{t(option.descKey)}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
