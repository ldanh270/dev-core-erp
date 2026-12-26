import { PageCard, PageContainer, PageHeader } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  useLeavePolicy,
  usePreviewLeaveFormula,
  useUpdateLeavePolicy,
} from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"
import type { LeaveEmployeeType } from "@/lib/api/leave.api"
import { toast } from "@/lib/toast"

import { useEffect, useState } from "react"

import { Loader2, Play, Save } from "lucide-react"

const EMPLOYEE_TYPES: LeaveEmployeeType[] = ["FULL_TIME", "PART_TIME", "CONTRACTOR", "INTERN"]

function getEmployeeTypeLabel(
  empType: LeaveEmployeeType,
  t: ReturnType<typeof useLocale>["t"],
): string {
  switch (empType) {
    case "FULL_TIME":
      return t("leave:employeeTypes.FULL_TIME")
    case "PART_TIME":
      return t("leave:employeeTypes.PART_TIME")
    case "CONTRACTOR":
      return t("leave:employeeTypes.CONTRACTOR")
    case "INTERN":
      return t("leave:employeeTypes.INTERN")
  }
}

/**
 * HR/Admin page configuring company-wide leave policy settings, Excel-like quota & carry-over
 * formulas (with live dry-run preview), eligible employee types, and submission timing rules.
 */
export default function LeavePolicySettings() {
  const { t } = useLocale()
  const { data: policy, isLoading } = useLeavePolicy()
  const updatePolicy = useUpdateLeavePolicy()
  const previewMutation = usePreviewLeaveFormula()

  const [annualQuotaDays, setAnnualQuotaDays] = useState("12")
  const [quotaFormula, setQuotaFormula] = useState("")
  const [carryOverEnabled, setCarryOverEnabled] = useState(true)
  const [maxCarryOverDays, setMaxCarryOverDays] = useState("5")
  const [carryOverFormula, setCarryOverFormula] = useState("")
  const [carryOverExpiryMonth, setCarryOverExpiryMonth] = useState("")
  const [eligibleEmployeeTypes, setEligibleEmployeeTypes] = useState<LeaveEmployeeType[]>([
    "FULL_TIME",
  ])
  const [allowBackdatedLeave, setAllowBackdatedLeave] = useState(true)
  const [maxBackdateDays, setMaxBackdateDays] = useState("3")
  const [cutoffMinutesBeforeShift, setCutoffMinutesBeforeShift] = useState("0")

  const [sampleHireDate, setSampleHireDate] = useState(`${new Date().getFullYear()}-07-10`)
  const [sampleYear, setSampleYear] = useState(String(new Date().getFullYear()))
  const [samplePrevRemaining, setSamplePrevRemaining] = useState("8")
  const [previewResult, setPreviewResult] = useState<{
    valid: boolean
    previewValue?: number
    error?: string
  } | null>(null)

  useEffect(() => {
    if (!policy) return
    setAnnualQuotaDays(String(policy.annualQuotaDays))
    setQuotaFormula(policy.quotaFormula)
    setCarryOverEnabled(policy.carryOverEnabled)
    setMaxCarryOverDays(policy.maxCarryOverDays !== null ? String(policy.maxCarryOverDays) : "")
    setCarryOverFormula(policy.carryOverFormula)
    setCarryOverExpiryMonth(
      policy.carryOverExpiryMonth !== null ? String(policy.carryOverExpiryMonth) : "",
    )
    setEligibleEmployeeTypes(policy.eligibleEmployeeTypes)
    setAllowBackdatedLeave(policy.allowBackdatedLeave)
    setMaxBackdateDays(String(policy.maxBackdateDays))
    setCutoffMinutesBeforeShift(String(policy.cutoffMinutesBeforeShift))
  }, [policy])

  const handleToggleType = (empType: LeaveEmployeeType) => {
    setEligibleEmployeeTypes((prev) =>
      prev.includes(empType) ? prev.filter((item) => item !== empType) : [...prev, empType],
    )
  }

  const handlePreview = (kind: "QUOTA" | "CARRY_OVER") => {
    previewMutation.mutate(
      {
        kind,
        formula: kind === "QUOTA" ? quotaFormula : carryOverFormula,
        annualQuotaDays: Number(annualQuotaDays) || 0,
        maxCarryOverDays: maxCarryOverDays.trim() ? Number(maxCarryOverDays) : null,
        hireDate: sampleHireDate,
        year: Number(sampleYear) || new Date().getFullYear(),
        prevRemaining: Number(samplePrevRemaining) || 0,
        employeeType: eligibleEmployeeTypes[0] ?? "FULL_TIME",
        eligibleEmployeeTypes,
      },
      {
        onSuccess: (res) => {
          setPreviewResult(res)
        },
      },
    )
  }

  const handleSave = () => {
    updatePolicy.mutate(
      {
        annualQuotaDays: Number(annualQuotaDays) || 0,
        quotaFormula: quotaFormula.trim(),
        carryOverEnabled,
        maxCarryOverDays: maxCarryOverDays.trim() ? Number(maxCarryOverDays) : null,
        carryOverFormula: carryOverFormula.trim(),
        carryOverExpiryMonth: carryOverExpiryMonth.trim() ? Number(carryOverExpiryMonth) : null,
        eligibleEmployeeTypes,
        allowBackdatedLeave,
        maxBackdateDays: Number(maxBackdateDays) || 0,
        cutoffMinutesBeforeShift: Number(cutoffMinutesBeforeShift) || 0,
      },
      {
        onSuccess: () => {
          toast.success(t("leave:policyPage.saveSuccess"))
        },
        onError: (err: unknown) => {
          const message = err instanceof Error ? err.message : t("leave:policyPage.saveError")
          toast.error(message)
        },
      },
    )
  }

  return (
    <PageContainer variant="default" className="max-w-5xl space-y-5 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader
          title={t("leave:policyPage.title")}
          description={t("leave:policyPage.description")}
        />
        <Button
          type="button"
          onClick={handleSave}
          disabled={isLoading || updatePolicy.isPending || eligibleEmployeeTypes.length === 0}
          className="gap-2"
        >
          {updatePolicy.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          <span>
            {updatePolicy.isPending
              ? t("leave:policyPage.savingAction")
              : t("leave:policyPage.saveAction")}
          </span>
        </Button>
      </div>

      {isLoading ? (
        <PageCard className="flex h-48 items-center justify-center">
          <Loader2 className="size-6 animate-spin text-primary" />
        </PageCard>
      ) : (
        <div className="space-y-4">
          <PageCard
            padding="sm"
            title={t("leave:policyPage.annualSectionTitle")}
            bodyClassName="space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  {t("leave:policyPage.annualQuotaLabel")}
                </label>
                <Input
                  type="number"
                  min={0}
                  max={365}
                  step="0.5"
                  value={annualQuotaDays}
                  onChange={(e) => {
                    setAnnualQuotaDays(e.target.value)
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  {t("leave:policyPage.eligibleTypesLabel")}
                </label>
                <div className="flex flex-wrap gap-4 pt-2">
                  {EMPLOYEE_TYPES.map((empType) => (
                    <label
                      key={empType}
                      className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground"
                    >
                      <input
                        type="checkbox"
                        className="size-4 rounded border-input accent-primary"
                        checked={eligibleEmployeeTypes.includes(empType)}
                        onChange={() => {
                          handleToggleType(empType)
                        }}
                      />
                      <span>{getEmployeeTypeLabel(empType, t)}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                {t("leave:policyPage.quotaFormulaLabel")}
              </label>
              <Textarea
                rows={2}
                className="font-mono text-xs"
                value={quotaFormula}
                onChange={(e) => {
                  setQuotaFormula(e.target.value)
                }}
              />
              <p className="text-[11px] text-muted-foreground">
                {t("leave:policyPage.quotaVarsHint")}
              </p>
            </div>
          </PageCard>

          <PageCard
            padding="sm"
            title={t("leave:policyPage.carryOverSectionTitle")}
            bodyClassName="space-y-4"
          >
            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-4 py-3">
              <span className="text-sm font-medium text-foreground">
                {t("leave:policyPage.carryOverEnabledLabel")}
              </span>
              <Switch checked={carryOverEnabled} onCheckedChange={setCarryOverEnabled} />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  {t("leave:policyPage.maxCarryOverLabel")}
                </label>
                <Input
                  type="number"
                  min={0}
                  max={365}
                  step="0.5"
                  value={maxCarryOverDays}
                  onChange={(e) => {
                    setMaxCarryOverDays(e.target.value)
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  {t("leave:policyPage.carryOverExpiryLabel")}
                </label>
                <Input
                  type="number"
                  min={1}
                  max={12}
                  value={carryOverExpiryMonth}
                  onChange={(e) => {
                    setCarryOverExpiryMonth(e.target.value)
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                {t("leave:policyPage.carryOverFormulaLabel")}
              </label>
              <Textarea
                rows={2}
                className="font-mono text-xs"
                value={carryOverFormula}
                onChange={(e) => {
                  setCarryOverFormula(e.target.value)
                }}
              />
              <p className="text-[11px] text-muted-foreground">
                {t("leave:policyPage.carryOverVarsHint")}
              </p>
            </div>
          </PageCard>

          <PageCard
            padding="sm"
            title={t("leave:policyPage.timingSectionTitle")}
            bodyClassName="space-y-4"
          >
            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-4 py-3">
              <span className="text-sm font-medium text-foreground">
                {t("leave:policyPage.allowBackdatedLabel")}
              </span>
              <Switch checked={allowBackdatedLeave} onCheckedChange={setAllowBackdatedLeave} />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  {t("leave:policyPage.maxBackdateDaysLabel")}
                </label>
                <Input
                  type="number"
                  min={0}
                  max={365}
                  value={maxBackdateDays}
                  onChange={(e) => {
                    setMaxBackdateDays(e.target.value)
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  {t("leave:policyPage.cutoffMinutesLabel")}
                </label>
                <Input
                  type="number"
                  min={0}
                  max={1440}
                  value={cutoffMinutesBeforeShift}
                  onChange={(e) => {
                    setCutoffMinutesBeforeShift(e.target.value)
                  }}
                />
              </div>
            </div>
          </PageCard>

          <PageCard
            padding="sm"
            title={t("leave:policyPage.previewTitle")}
            bodyClassName="space-y-4"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  {t("leave:policyPage.previewHireDateLabel")}
                </label>
                <Input
                  type="date"
                  value={sampleHireDate}
                  onChange={(e) => {
                    setSampleHireDate(e.target.value)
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
                  onChange={(e) => {
                    setSampleYear(e.target.value)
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
                  onChange={(e) => {
                    setSamplePrevRemaining(e.target.value)
                  }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={previewMutation.isPending}
                onClick={() => {
                  handlePreview("QUOTA")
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
                disabled={previewMutation.isPending}
                onClick={() => {
                  handlePreview("CARRY_OVER")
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
        </div>
      )}
    </PageContainer>
  )
}
