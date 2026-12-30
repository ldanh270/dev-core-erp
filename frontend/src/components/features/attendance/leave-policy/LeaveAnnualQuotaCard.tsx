import { PageCard } from "@/components/common"
import { ExcelFormulaInput } from "@/components/features/payroll/ExcelFormulaInput"
import { Input } from "@/components/ui/input"
import {
  LEAVE_POLICY_EMPLOYEE_TYPES,
  LEAVE_QUOTA_CUSTOM_VARS,
  getLeaveEmployeeTypeLabel,
} from "@/hooks/leave/use-leave-policy-settings"
import { useLocale } from "@/hooks/use-locale"
import type { LeaveEmployeeType } from "@/lib/api/leave.api"

/** Props for the annual leave quota and eligibility settings card. */
export interface ILeaveAnnualQuotaCardProps {
  annualQuotaDays: string
  eligibleEmployeeTypes: LeaveEmployeeType[]
  quotaFormula: string
  onAnnualQuotaDaysChange: (value: string) => void
  onToggleEmployeeType: (empType: LeaveEmployeeType) => void
  onQuotaFormulaChange: (value: string) => void
}

/**
 * Renders the annual leave quota configuration card including base quota days,
 * eligible employee classification checkboxes, and the Excel-like quota formula editor.
 *
 * @param props - Controlled quota values and change callbacks (`ILeaveAnnualQuotaCardProps`).
 */
export function LeaveAnnualQuotaCard({
  annualQuotaDays,
  eligibleEmployeeTypes,
  quotaFormula,
  onAnnualQuotaDaysChange,
  onToggleEmployeeType,
  onQuotaFormulaChange,
}: ILeaveAnnualQuotaCardProps) {
  const { t } = useLocale()

  return (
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
            onChange={(event) => {
              onAnnualQuotaDaysChange(event.target.value)
            }}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("leave:policyPage.eligibleTypesLabel")}
          </label>
          <div className="flex flex-wrap gap-4 pt-2">
            {LEAVE_POLICY_EMPLOYEE_TYPES.map((empType) => (
              <label
                key={empType}
                className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground"
              >
                <input
                  type="checkbox"
                  className="size-4 rounded border-input accent-primary"
                  checked={eligibleEmployeeTypes.includes(empType)}
                  onChange={() => {
                    onToggleEmployeeType(empType)
                  }}
                />
                <span>{getLeaveEmployeeTypeLabel(empType, t)}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          {t("leave:policyPage.quotaFormulaLabel")}
        </label>
        <ExcelFormulaInput
          value={quotaFormula}
          onChange={onQuotaFormulaChange}
          customVariables={LEAVE_QUOTA_CUSTOM_VARS}
          disableServerValidation
          placeholder="VD: IF(hireDay <= 15, annualBase * (12 - hireMonth + 1) / 12, annualBase * (12 - hireMonth) / 12) + INT(seniorityYears / 5)"
        />
        <p className="text-[11px] text-muted-foreground">{t("leave:policyPage.quotaVarsHint")}</p>
      </div>
    </PageCard>
  )
}
