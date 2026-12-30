import { PageCard } from "@/components/common"
import { ExcelFormulaInput } from "@/components/features/payroll/ExcelFormulaInput"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { LEAVE_CARRY_OVER_CUSTOM_VARS } from "@/hooks/leave/use-leave-policy-settings"
import { useLocale } from "@/hooks/use-locale"

/** Props for the year-end leave carry-over policy configuration card. */
export interface ILeaveCarryOverCardProps {
  carryOverEnabled: boolean
  maxCarryOverDays: string
  carryOverExpiryMonth: string
  carryOverFormula: string
  onCarryOverEnabledChange: (checked: boolean) => void
  onMaxCarryOverDaysChange: (value: string) => void
  onCarryOverExpiryMonthChange: (value: string) => void
  onCarryOverFormulaChange: (value: string) => void
}

/**
 * Renders the leave carry-over policy card controlling enablement, cap days,
 * expiration month, and the carry-over formula expression.
 *
 * @param props - Controlled carry-over values and change callbacks (`ILeaveCarryOverCardProps`).
 */
export function LeaveCarryOverCard({
  carryOverEnabled,
  maxCarryOverDays,
  carryOverExpiryMonth,
  carryOverFormula,
  onCarryOverEnabledChange,
  onMaxCarryOverDaysChange,
  onCarryOverExpiryMonthChange,
  onCarryOverFormulaChange,
}: ILeaveCarryOverCardProps) {
  const { t } = useLocale()

  return (
    <PageCard
      padding="sm"
      title={t("leave:policyPage.carryOverSectionTitle")}
      bodyClassName="space-y-4"
    >
      <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-4 py-3">
        <span className="text-sm font-medium text-foreground">
          {t("leave:policyPage.carryOverEnabledLabel")}
        </span>
        <Switch checked={carryOverEnabled} onCheckedChange={onCarryOverEnabledChange} />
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
            onChange={(event) => {
              onMaxCarryOverDaysChange(event.target.value)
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
            onChange={(event) => {
              onCarryOverExpiryMonthChange(event.target.value)
            }}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          {t("leave:policyPage.carryOverFormulaLabel")}
        </label>
        <ExcelFormulaInput
          value={carryOverFormula}
          onChange={onCarryOverFormulaChange}
          customVariables={LEAVE_CARRY_OVER_CUSTOM_VARS}
          disableServerValidation
          placeholder="VD: MIN(prevRemaining, maxCarryOver)"
        />
        <p className="text-[11px] text-muted-foreground">
          {t("leave:policyPage.carryOverVarsHint")}
        </p>
      </div>
    </PageCard>
  )
}
