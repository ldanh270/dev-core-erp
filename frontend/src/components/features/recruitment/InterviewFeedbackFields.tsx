import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { InterviewRecommendation } from "@/hooks/recruitment/use-interview-feedback-form"

import { Star } from "lucide-react"

const RATING_VALUES = [1, 2, 3, 4, 5] as const

const RECOMMENDATION_OPTIONS = [
  { value: "strong_hire", label: "Rất nên tuyển", desc: "Xuất sắc, vượt kỳ vọng" },
  { value: "hire", label: "Nên tuyển", desc: "Đạt yêu cầu chung" },
  { value: "no_hire", label: "Không nên tuyển", desc: "Chưa phù hợp" },
  {
    value: "strong_no_hire",
    label: "Tuyệt đối không",
    desc: "Thiếu nhiều kỹ năng cốt lõi",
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
  return (
    <div className="p-6 space-y-6">
      <div className="space-y-3">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Đánh giá tổng quan <span className="text-destructive">*</span>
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
          Điểm mạnh
        </Label>
        <Textarea
          placeholder="Ghi nhận điểm mạnh của ứng viên..."
          className="min-h-[100px] resize-none rounded-xl"
          value={strengths}
          onChange={(event) => setStrengths(event.target.value)}
        />
      </div>

      <div className="space-y-3">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Điểm yếu / Cần cải thiện
        </Label>
        <Textarea
          placeholder="Ghi nhận những điểm cần khắc phục..."
          className="min-h-[100px] resize-none rounded-xl"
          value={weaknesses}
          onChange={(event) => setWeaknesses(event.target.value)}
        />
      </div>

      <div className="space-y-3">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Đề xuất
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
                <span className="font-semibold text-sm">{option.label}</span>
                <span className="mt-1 text-[10px] text-muted-foreground">{option.desc}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
