import { Badge } from "@/components/ui/badge"
import { COMPONENT_TYPE } from "@/config/entities/payroll.config"
import { useLocale } from "@/hooks/use-locale"
import { formatCurrency } from "@/lib/utils"
import type { IPayslipDetail } from "@/types/payroll.types"

interface IPayslipComponentsTabProps {
  details: IPayslipDetail[]
  type: (typeof COMPONENT_TYPE)[keyof typeof COMPONENT_TYPE]
}

/**
 * Presenter tab listing line-item salary components with formula transparency and taxability badges.
 */
export function PayslipComponentsTab({ details, type }: IPayslipComponentsTabProps) {
  const { t } = useLocale()
  const filtered = details.filter((d) => d.type === type)
  const isAddition = type === COMPONENT_TYPE.ADDITION

  return (
    <div className="p-6 space-y-3">
      {filtered.map((detail, idx) => (
        <div
          key={detail.id ?? `${detail.code ?? detail.name}-${idx}`}
          className="flex justify-between items-start gap-4 py-3 border-b border-border/50 last:border-0"
        >
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-foreground font-medium">{detail.name}</span>
              {detail.code && (
                <span className="font-mono text-[11px] text-muted-foreground">({detail.code})</span>
              )}
              {isAddition && detail.isTaxable !== undefined && (
                <Badge variant="outline" className="text-[10px] py-0">
                  {detail.isTaxable ? "Chịu thuế" : "Miễn thuế"}
                </Badge>
              )}
              {detail.overrideFormula && (
                <Badge
                  variant="secondary"
                  className="text-[10px] py-0 text-amber-700 dark:text-amber-400"
                >
                  Đã ghi đè công thức
                </Badge>
              )}
            </div>
            {(detail.overrideFormula || detail.formulaUsed) && (
              <div className="font-mono text-[11px] text-muted-foreground truncate">
                fx = {detail.overrideFormula ?? detail.formulaUsed}
              </div>
            )}
          </div>
          <span
            className={`font-semibold whitespace-nowrap tabular-nums ${
              isAddition ? "text-success" : "text-destructive"
            }`}
          >
            {isAddition ? "+" : "-"}
            {formatCurrency(detail.value)}
          </span>
        </div>
      ))}
      {filtered.length === 0 && (
        <div className="flex h-24 items-center justify-center">
          <p className="text-muted-foreground italic text-sm">
            {isAddition
              ? t("payroll:managementPayslips.payslipDetail.components.emptyAdditions")
              : t("payroll:managementPayslips.payslipDetail.components.emptyDeductions")}
          </p>
        </div>
      )}
    </div>
  )
}
