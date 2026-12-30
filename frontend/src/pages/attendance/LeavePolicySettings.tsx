import { PageCard, PageContainer, PageHeader } from "@/components/common"
import { LeaveAnnualQuotaCard } from "@/components/features/attendance/leave-policy/LeaveAnnualQuotaCard"
import { LeaveCarryOverCard } from "@/components/features/attendance/leave-policy/LeaveCarryOverCard"
import { LeaveFormulaPreviewCard } from "@/components/features/attendance/leave-policy/LeaveFormulaPreviewCard"
import { LeaveTimingRulesCard } from "@/components/features/attendance/leave-policy/LeaveTimingRulesCard"
import { Button } from "@/components/ui/button"
import { useLeavePolicySettings } from "@/hooks/leave/use-leave-policy-settings"
import { useLocale } from "@/hooks/use-locale"

import { Loader2, Save } from "lucide-react"

/**
 * Composes the company-wide leave policy settings page from annual quota,
 * carry-over, submission timing, and formula preview cards.
 * Presentation only; state, queries, and mutations live in `useLeavePolicySettings`.
 */
export default function LeavePolicySettings() {
  const { t } = useLocale()
  const {
    isLoading,
    isSaving,
    isPreviewing,
    canSave,
    annualQuotaDays,
    setAnnualQuotaDays,
    quotaFormula,
    setQuotaFormula,
    carryOverEnabled,
    setCarryOverEnabled,
    maxCarryOverDays,
    setMaxCarryOverDays,
    carryOverFormula,
    setCarryOverFormula,
    carryOverExpiryMonth,
    setCarryOverExpiryMonth,
    eligibleEmployeeTypes,
    allowBackdatedLeave,
    setAllowBackdatedLeave,
    maxBackdateDays,
    setMaxBackdateDays,
    cutoffMinutesBeforeShift,
    setCutoffMinutesBeforeShift,
    sampleHireDate,
    setSampleHireDate,
    sampleYear,
    setSampleYear,
    samplePrevRemaining,
    setSamplePrevRemaining,
    previewResult,
    handleToggleType,
    handlePreview,
    handleSave,
  } = useLeavePolicySettings()

  return (
    <PageContainer variant="default" className="max-w-5xl space-y-5 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader
          title={t("leave:policyPage.title")}
          description={t("leave:policyPage.description")}
        />
        <Button type="button" onClick={handleSave} disabled={!canSave} className="gap-2">
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          <span>
            {isSaving ? t("leave:policyPage.savingAction") : t("leave:policyPage.saveAction")}
          </span>
        </Button>
      </div>

      {isLoading ? (
        <PageCard className="flex h-48 items-center justify-center">
          <Loader2 className="size-6 animate-spin text-primary" />
        </PageCard>
      ) : (
        <div className="space-y-4">
          <LeaveAnnualQuotaCard
            annualQuotaDays={annualQuotaDays}
            eligibleEmployeeTypes={eligibleEmployeeTypes}
            quotaFormula={quotaFormula}
            onAnnualQuotaDaysChange={setAnnualQuotaDays}
            onToggleEmployeeType={handleToggleType}
            onQuotaFormulaChange={setQuotaFormula}
          />

          <LeaveCarryOverCard
            carryOverEnabled={carryOverEnabled}
            maxCarryOverDays={maxCarryOverDays}
            carryOverExpiryMonth={carryOverExpiryMonth}
            carryOverFormula={carryOverFormula}
            onCarryOverEnabledChange={setCarryOverEnabled}
            onMaxCarryOverDaysChange={setMaxCarryOverDays}
            onCarryOverExpiryMonthChange={setCarryOverExpiryMonth}
            onCarryOverFormulaChange={setCarryOverFormula}
          />

          <LeaveTimingRulesCard
            allowBackdatedLeave={allowBackdatedLeave}
            maxBackdateDays={maxBackdateDays}
            cutoffMinutesBeforeShift={cutoffMinutesBeforeShift}
            onAllowBackdatedLeaveChange={setAllowBackdatedLeave}
            onMaxBackdateDaysChange={setMaxBackdateDays}
            onCutoffMinutesBeforeShiftChange={setCutoffMinutesBeforeShift}
          />

          <LeaveFormulaPreviewCard
            sampleHireDate={sampleHireDate}
            sampleYear={sampleYear}
            samplePrevRemaining={samplePrevRemaining}
            previewResult={previewResult}
            isPreviewing={isPreviewing}
            onSampleHireDateChange={setSampleHireDate}
            onSampleYearChange={setSampleYear}
            onSamplePrevRemainingChange={setSamplePrevRemaining}
            onPreview={handlePreview}
          />
        </div>
      )}
    </PageContainer>
  )
}
