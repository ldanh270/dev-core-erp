import { AppDrawer } from "@/components/common/AppDrawer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ADVANCE_DEDUCTION_STATUS, COMPONENT_TYPE } from "@/config/entities/payroll.config"
import {
  usePayslipDetailContent,
  usePayslipDetailPage,
} from "@/hooks/payroll/use-payslip-detail-page"
import { formatCurrency } from "@/lib/utils"
import type { IPayslip } from "@/types/payroll.types"

import { Activity, Briefcase, Clock, DollarSign, MessageSquare, Wallet } from "lucide-react"

import { PayslipAttendanceSummary } from "./payslip-detail/PayslipAttendanceSummary"
import { PayslipComponentsTab } from "./payslip-detail/PayslipComponentsTab"
import { PayslipDailyWorkTab } from "./payslip-detail/PayslipDailyWorkTab"
import { PayslipFeedbackDialog } from "./payslip-detail/PayslipFeedbackDialog"
import { PayslipOverviewCard } from "./payslip-detail/PayslipOverviewCard"

/** Props contract for `PayslipDetailContent`. */
interface IPayslipDetailContentProps {
  payslip: IPayslip | null
}

/** Props contract for `PayslipDetailPage`. */
interface IPayslipDetailPageProps {
  isOpen?: boolean
  payslip: IPayslip | null
  onClose: () => void
}

/**
 * Renders the tabbed payslip breakdown (daily work logs, additions, deductions, salary advances,
 * and part-time project hours) plus the discrepancy feedback dialog.
 * UI only; feedback state and section derivations live in `usePayslipDetailContent`.
 *
 * @param props - Payslip payload to inspect (`IPayslipDetailContentProps`).
 */
export function PayslipDetailContent({ payslip }: IPayslipDetailContentProps) {
  const {
    t,
    feedbackOpen,
    setFeedbackOpen,
    feedbackDate,
    openFeedback,
    dailyWorkLogs,
    advanceDeductions,
    partTimeBreakdown,
    hasAdvanceDeducted,
  } = usePayslipDetailContent(payslip)

  if (!payslip) {
    return (
      <div className="flex h-40 items-center justify-center text-destructive bg-background border border-border rounded-card shadow-none">
        <p>{t("payroll:managementPayslips.payslipDetail.loadError")}</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-section">
        <PayslipOverviewCard
          payslip={payslip}
          onOpenFeedback={() => {
            openFeedback()
          }}
        />

        <PayslipAttendanceSummary
          workingDays={payslip.workingDays}
          absentDays={payslip.absentDays}
          overtimeMinutes={payslip.overtimeMinutes}
        />

        <Tabs
          defaultValue="daily-work"
          className="bg-background border border-border rounded-card overflow-hidden shadow-none gap-0"
        >
          <div className="px-card py-4 border-b border-border bg-muted/50 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <TabsList className="w-full sm:w-auto max-w-full justify-start overflow-x-auto flex-nowrap h-auto">
              <TabsTrigger value="daily-work" className="gap-1.5 whitespace-nowrap">
                <Clock className="size-4 shrink-0" />
                {t("payroll:managementPayslips.payslipDetail.tabs.dailyWork")}
              </TabsTrigger>
              <TabsTrigger value="additions" className="gap-1.5 whitespace-nowrap">
                <DollarSign className="size-4 shrink-0" />
                {t("payroll:managementPayslips.payslipDetail.tabs.additions")}
                <span className="hidden xl:inline text-success">
                  +{formatCurrency(payslip.totalAdditions)}
                </span>
              </TabsTrigger>
              <TabsTrigger value="deductions" className="gap-1.5 whitespace-nowrap">
                <Activity className="size-4 shrink-0" />
                {t("payroll:managementPayslips.payslipDetail.tabs.deductions")}
                <span className="hidden xl:inline text-destructive">
                  -{formatCurrency(payslip.totalDeductions)}
                </span>
              </TabsTrigger>
              <TabsTrigger value="advances" className="gap-1.5 whitespace-nowrap">
                <Wallet className="size-4 shrink-0" />
                Tạm ứng
                {hasAdvanceDeducted && (
                  <span className="hidden xl:inline text-amber-600 dark:text-amber-400">
                    -{formatCurrency(payslip.totalAdvanceDeducted ?? 0)}
                  </span>
                )}
              </TabsTrigger>
              {partTimeBreakdown.length > 0 && (
                <TabsTrigger value="part-time" className="gap-1.5 whitespace-nowrap">
                  <Briefcase className="size-4 shrink-0" />
                  Dự án (PT)
                </TabsTrigger>
              )}
            </TabsList>
            {payslip.canFeedback ? (
              <Button
                variant="outline"
                size="sm"
                className="rounded-full shrink-0"
                onClick={() => {
                  openFeedback()
                }}
              >
                <MessageSquare className="size-4 mr-2" />
                {t("payroll:managementPayslips.payslipDetail.reportDiscrepancy")}
              </Button>
            ) : null}
          </div>

          <TabsContent value="daily-work" className="m-0">
            <PayslipDailyWorkTab
              dailyWorkLogs={dailyWorkLogs}
              canFeedback={payslip.canFeedback}
              onOpenFeedback={openFeedback}
            />
          </TabsContent>

          <TabsContent value="additions" className="m-0">
            <PayslipComponentsTab details={payslip.details} type={COMPONENT_TYPE.ADDITION} />
          </TabsContent>

          <TabsContent value="deductions" className="m-0">
            <PayslipComponentsTab details={payslip.details} type={COMPONENT_TYPE.DEDUCTION} />
          </TabsContent>

          <TabsContent value="advances" className="m-0 p-6">
            {advanceDeductions.length === 0 ? (
              <div className="flex h-24 items-center justify-center text-sm text-muted-foreground italic">
                Không có khoản tạm ứng nào được cấn trừ trong kỳ lương này.
              </div>
            ) : (
              <div className="space-y-3">
                {advanceDeductions.map((ded) => (
                  <div
                    key={ded.id}
                    className="flex items-start justify-between gap-4 py-3 border-b border-border/50 last:border-0"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">
                          {ded.advance?.reason || "Tạm ứng lương"}
                        </span>
                        <Badge variant="outline" className="text-[10px]">
                          {ded.status === ADVANCE_DEDUCTION_STATUS.CONFIRMED
                            ? "Đã chốt trừ"
                            : "Tạm giữ (Chờ thanh toán)"}
                        </Badge>
                      </div>
                      {ded.advance && (
                        <div className="text-xs text-muted-foreground">
                          Tổng ứng: {formatCurrency(ded.advance.amount)} · Dư nợ còn lại:{" "}
                          <span className="font-semibold text-foreground">
                            {formatCurrency(ded.advance.remainingAmount)}
                          </span>
                        </div>
                      )}
                    </div>
                    <span className="font-semibold text-amber-600 dark:text-amber-400 tabular-nums whitespace-nowrap">
                      -{formatCurrency(ded.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {partTimeBreakdown.length > 0 && (
            <TabsContent value="part-time" className="m-0 p-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Dự án</TableHead>
                    <TableHead className="text-right">Đơn giá/giờ</TableHead>
                    <TableHead className="text-right">Giờ thường</TableHead>
                    <TableHead className="text-right">Giờ OT</TableHead>
                    <TableHead className="text-right">Thành tiền gốc</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {partTimeBreakdown.map((item) => (
                    <TableRow key={item.projectId}>
                      <TableCell className="font-medium">{item.projectName}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCurrency(item.hourlyRate)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {item.regularHours}h
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {item.overtimeHours}h
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(item.totalAmount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          )}
        </Tabs>
      </div>

      <PayslipFeedbackDialog
        open={feedbackOpen}
        onOpenChange={setFeedbackOpen}
        payslipId={payslip.id}
        initialDate={feedbackDate}
      />
    </>
  )
}

/**
 * Renders the standalone right-side detail drawer wrapping `PayslipDetailContent` for non-table views.
 * UI only; localized period copy resolution lives in `usePayslipDetailPage`.
 *
 * @param props - Drawer visibility, active payslip record, and close handler (`IPayslipDetailPageProps`).
 */
export function PayslipDetailPage({ isOpen = true, payslip, onClose }: IPayslipDetailPageProps) {
  const { t, periodDescription } = usePayslipDetailPage(payslip)

  return (
    <AppDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={t("payroll:managementPayslips.payslipDetail.title")}
      description={periodDescription}
      widthClassName="w-full sm:max-w-4xl"
      contentClassName="p-modal-body"
      footerActions={
        <Button type="button" variant="outline" onClick={onClose}>
          {t("common:actions.close")}
        </Button>
      }
    >
      <PayslipDetailContent payslip={payslip} />
    </AppDrawer>
  )
}
