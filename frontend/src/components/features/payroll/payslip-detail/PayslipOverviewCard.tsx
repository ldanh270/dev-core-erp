import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  getPayrollStatusBadge,
  getPayrollStatusLabel,
  getPayslipReceiptStatusLabel,
} from "@/config/entities/payroll.config"
import { useLocale } from "@/hooks/use-locale"
import { formatCurrency } from "@/lib/utils"
import type { IPayslip } from "@/types/payroll.types"

import { MessageSquare } from "lucide-react"

interface IPayslipOverviewCardProps {
  payslip: IPayslip
  onOpenFeedback: () => void
}

/**
 * Hero card summarizing net pay, gross salary, total deductions, and current payslip status.
 */
export function PayslipOverviewCard({ payslip, onOpenFeedback }: IPayslipOverviewCardProps) {
  const { t } = useLocale()

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none p-6 flex flex-col gap-4">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-2">
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            {t("payroll:managementPayslips.payslipDetail.overview.netSalary")}
          </span>
          <div className="text-5xl font-bold text-primary">{formatCurrency(payslip.netSalary)}</div>
          <div className="flex flex-wrap items-center gap-2">
            {payslip.status ? (
              <Badge
                variant={getPayrollStatusBadge(payslip.status)}
                className="rounded-full shadow-none"
              >
                {getPayrollStatusLabel(payslip.status)}
              </Badge>
            ) : null}
            <Badge variant="outline" className="rounded-full shadow-none">
              {getPayslipReceiptStatusLabel(payslip.receiptStatus)}
            </Badge>
            {payslip.isPreview ? (
              <Badge variant="secondary" className="rounded-full shadow-none">
                {t("payroll:managementPayslips.payslipDetail.overview.previewBadge")}
              </Badge>
            ) : null}
          </div>
        </div>
        {payslip.canFeedback ? (
          <Button type="button" className="rounded-full" onClick={onOpenFeedback}>
            <MessageSquare className="h-4 w-4 mr-2" />
            {t("payroll:managementPayslips.payslipDetail.overview.feedbackButton")}
          </Button>
        ) : null}
      </div>
    </div>
  )
}
