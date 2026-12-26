import { getPayrollStatusLabel } from "@/config/entities/payroll.config"
import { COMMON_TEXTS } from "@/config/system.config"
import type { IPayroll, IPayrollWithPayslips, IPayslipWithEmployee } from "@/types/payroll.types"
import {
  EXPORT_FORMAT,
  type ExportFormat,
  type IExportColumn,
  exportTabularData,
} from "@/utils/export"
import { formatDateTime } from "@/utils/formatters"

const PAYROLL_LIST_COLUMNS: readonly IExportColumn<IPayroll>[] = [
  { header: "ID", accessor: (p) => p.id, width: 26 },
  { header: "Period Month", accessor: (p) => p.periodMonth, width: 14 },
  { header: "Period Year", accessor: (p) => p.periodYear, width: 14 },
  { header: "Status", accessor: (p) => getPayrollStatusLabel(p.status), width: 18 },
  { header: "Total Amount", accessor: (p) => p.totalAmount, width: 18 },
  {
    header: "Approved By",
    accessor: (p) => p.approvedById ?? COMMON_TEXTS.NOT_AVAILABLE,
    width: 24,
  },
  {
    header: "Approved At",
    accessor: (p) => (p.approvedAt ? formatDateTime(p.approvedAt) : COMMON_TEXTS.NOT_AVAILABLE),
    width: 20,
  },
  {
    header: "Reject Reason",
    accessor: (p) => p.rejectReason ?? COMMON_TEXTS.NOT_AVAILABLE,
    width: 28,
  },
  { header: "Created At", accessor: (p) => formatDateTime(p.createdAt), width: 20 },
]

const PAYROLL_DETAIL_COLUMNS: readonly IExportColumn<IPayslipWithEmployee>[] = [
  {
    header: "Employee Name",
    accessor: (ps) => ps.employee?.fullName ?? "",
    width: 26,
  },
  {
    header: "Email",
    accessor: (ps) => ps.employee?.email ?? "",
    width: 28,
  },
  { header: "Total Additions", accessor: (ps) => ps.totalAdditions, width: 18 },
  { header: "Total Deductions", accessor: (ps) => ps.totalDeductions, width: 18 },
  { header: "Net Salary", accessor: (ps) => ps.netSalary, width: 18 },
]

/** Exports payroll cycle summaries via the shared export strategy engine. */
export async function exportPayrolls(
  payrolls: readonly IPayroll[],
  format: ExportFormat = EXPORT_FORMAT.XLSX,
): Promise<void> {
  if (payrolls.length === 0) return
  const dateStamp = new Date().toISOString().slice(0, 10)
  await exportTabularData({
    data: payrolls,
    columns: PAYROLL_LIST_COLUMNS,
    filename: `payroll_export_${dateStamp}`,
    format,
    sheetName: "Payrolls",
  })
}

/** Exports individual employee payslip breakdowns for a single payroll period. */
export async function exportPayrollDetails(
  payroll: IPayrollWithPayslips,
  format: ExportFormat = EXPORT_FORMAT.XLSX,
): Promise<void> {
  if (!payroll.payslips || payroll.payslips.length === 0) return
  await exportTabularData({
    data: payroll.payslips,
    columns: PAYROLL_DETAIL_COLUMNS,
    filename: `payroll_${payroll.periodMonth}_${payroll.periodYear}_details`,
    format,
    sheetName: `${payroll.periodMonth}-${payroll.periodYear}`,
  })
}
