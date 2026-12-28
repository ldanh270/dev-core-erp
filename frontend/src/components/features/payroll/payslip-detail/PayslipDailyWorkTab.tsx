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
import { useLocale } from "@/hooks/use-locale"
import type { IPayslipDailyWorkLog } from "@/types/payroll.types"

import { MessageSquare } from "lucide-react"

/** Helper mapping attendance status code to localized label without dynamic object indexing. */
function getAttendanceStatusLabel(status: string, t: ReturnType<typeof useLocale>["t"]): string {
  switch (status) {
    case "on_time":
      return t("payroll:managementPayslips.payslipDetail.dailyWork.status.onTime")
    case "late":
      return t("payroll:managementPayslips.payslipDetail.dailyWork.status.late")
    case "early_leave":
      return t("payroll:managementPayslips.payslipDetail.dailyWork.status.earlyLeave")
    case "absent":
      return t("payroll:managementPayslips.payslipDetail.dailyWork.status.absent")
    case "overtime":
      return t("payroll:managementPayslips.payslipDetail.dailyWork.status.overtime")
    case "no_record":
      return t("payroll:managementPayslips.payslipDetail.dailyWork.status.noRecord")
    default:
      return status
  }
}

interface IPayslipDailyWorkTabProps {
  dailyWorkLogs: IPayslipDailyWorkLog[]
  canFeedback?: boolean
  onOpenFeedback: (date: string) => void
}

/**
 * Presenter tab rendering calendar breakdown of work shifts, overtime, and attendance punches.
 */
export function PayslipDailyWorkTab({
  dailyWorkLogs,
  canFeedback,
  onOpenFeedback,
}: IPayslipDailyWorkTabProps) {
  const { t } = useLocale()

  const formatWorkHours = (hours: number) =>
    t("payroll:managementPayslips.payslipDetail.dailyWork.hoursUnit", {
      hours: Math.max(0, hours).toFixed(2).replace(/\.00$/, ""),
    })

  return (
    <div className="max-h-95 overflow-auto">
      <Table>
        <TableHeader className="sticky top-0 z-10 bg-muted">
          <TableRow>
            <TableHead className="whitespace-nowrap">
              {t("payroll:managementPayslips.payslipDetail.dailyWork.columns.date")}
            </TableHead>
            <TableHead className="whitespace-nowrap">
              {t("payroll:managementPayslips.payslipDetail.dailyWork.columns.shift")}
            </TableHead>
            <TableHead className="whitespace-nowrap">
              {t("payroll:managementPayslips.payslipDetail.dailyWork.columns.status")}
            </TableHead>
            <TableHead className="text-right whitespace-nowrap">
              {t("payroll:managementPayslips.payslipDetail.dailyWork.columns.workHours")}
            </TableHead>
            <TableHead className="text-right whitespace-nowrap">
              {t("payroll:managementPayslips.payslipDetail.dailyWork.columns.overtime")}
            </TableHead>
            <TableHead className="text-right whitespace-nowrap">
              {t("payroll:managementPayslips.payslipDetail.dailyWork.columns.lateEarly")}
            </TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {dailyWorkLogs.map((day) => (
            <TableRow key={day.date}>
              <TableCell className="font-medium">
                {t("payroll:managementPayslips.payslipDetail.dailyWork.dayLabel", {
                  day: day.dayOfMonth,
                })}
                <div className="text-xs text-muted-foreground">{day.date}</div>
              </TableCell>
              <TableCell>{day.shiftName || "-"}</TableCell>
              <TableCell>
                <Badge variant="outline" className="rounded-full shadow-none">
                  {getAttendanceStatusLabel(day.status, t)}
                </Badge>
              </TableCell>
              <TableCell className="text-right">{formatWorkHours(day.workHours)}</TableCell>
              <TableCell className="text-right">
                {t("payroll:managementPayslips.payslipDetail.dailyWork.minutesUnit", {
                  minutes: day.overtimeMinutes,
                })}
              </TableCell>
              <TableCell className="text-right">
                {t("payroll:managementPayslips.payslipDetail.dailyWork.minutesUnit", {
                  minutes: day.lateMinutes + day.earlyLeaveMinutes,
                })}
              </TableCell>
              <TableCell className="text-right">
                {canFeedback ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8  rounded-full"
                    aria-label={t("payroll:managementPayslips.payslipDetail.reportDiscrepancy")}
                    onClick={() => {
                      onOpenFeedback(day.date)
                    }}
                  >
                    <MessageSquare className="size-4 " />
                  </Button>
                ) : null}
              </TableCell>
            </TableRow>
          ))}
          {dailyWorkLogs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                {t("payroll:managementPayslips.payslipDetail.dailyWork.empty")}
              </TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>
    </div>
  )
}
