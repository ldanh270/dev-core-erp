import { PageCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ILeavePolicyPreviewResult } from "@/hooks/leave/use-leave-policy-settings"
import { useLocale } from "@/hooks/use-locale"

import { Play } from "lucide-react"

/** Props for the interactive leave formula dry-run preview panel. */
export interface ILeaveFormulaPreviewCardProps {
  sampleHireDate: string
  sampleYear: string
  samplePrevRemaining: string
  previewResult: ILeavePolicyPreviewResult | null
  isPreviewing: boolean
  onSampleHireDateChange: (value: string) => void
  onSampleYearChange: (value: string) => void
  onSamplePrevRemainingChange: (value: string) => void
  onPreview: (kind: "QUOTA" | "CARRY_OVER") => void
}

/**
 * Renders sample input fields and dry-run triggers to verify quota and carry-over
 * formulas before saving policy changes.
 *
 * @param props - Sample parameters, evaluation result, and trigger callback (`ILeaveFormulaPreviewCardProps`).
 */
export function LeaveFormulaPreviewCard({
  sampleHireDate,
  sampleYear,
  samplePrevRemaining,
  previewResult,
  isPreviewing,
  onSampleHireDateChange,
  onSampleYearChange,
  onSamplePrevRemainingChange,
  onPreview,
}: ILeaveFormulaPreviewCardProps) {
  const { t } = useLocale()

  return (
    <PageCard padding="sm" title={t("leave:policyPage.previewTitle")} bodyClassName="space-y-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("leave:policyPage.previewHireDateLabel")}
          </label>
          <Input
            type="date"
            value={sampleHireDate}
            onChange={(event) => {
              onSampleHireDateChange(event.target.value)
            }}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("leave:policyPage.previewYearLabel")}
          </label>
          <Input
            type="number"
            value={sampleYear}
            onChange={(event) => {
              onSampleYearChange(event.target.value)
            }}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("leave:policyPage.previewPrevRemainingLabel")}
          </label>
          <Input
            type="number"
            value={samplePrevRemaining}
            onChange={(event) => {
              onSamplePrevRemainingChange(event.target.value)
            }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isPreviewing}
          onClick={() => {
            onPreview("QUOTA")
          }}
          className="gap-1.5"
        >
          <Play className="size-3.5" />
          <span>{t("leave:policyPage.previewQuotaBtn")}</span>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isPreviewing}
          onClick={() => {
            onPreview("CARRY_OVER")
          }}
          className="gap-1.5"
        >
          <Play className="size-3.5" />
          <span>{t("leave:policyPage.previewCarryBtn")}</span>
        </Button>
        {previewResult ? (
          <span
            className={
              previewResult.valid
                ? "text-xs font-semibold text-success"
                : "text-xs font-semibold text-destructive"
            }
          >
            {previewResult.valid
              ? t("leave:policyPage.previewResultValid", {
                  value: previewResult.previewValue ?? 0,
                })
              : t("leave:policyPage.previewResultInvalid", {
                  error: previewResult.error ?? "",
                })}
          </span>
        ) : null}
      </div>
    </PageCard>
  )
}
