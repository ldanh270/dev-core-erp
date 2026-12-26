import {
  getEmployeeStatusLabel,
  getEmployeeTypeLabel,
  getWorkScheduleTypeLabel,
} from "@/config/entities/employee.config"
import { i18n } from "@/i18n"
import { employeeApi } from "@/lib/api/employee.api"
import { formatDate } from "@/lib/utils"
import type { IEmployee, IEmployeeListQuery } from "@/types/employee.types"
import {
  EXPORT_FORMAT,
  type ExportFormat,
  type IExportColumn,
  exportTabularData,
} from "@/utils/export"

const EMPLOYEE_EXPORT_BATCH_SIZE = 500
const EMPLOYEE_EXPORT_MAX_PAGES = 20

/**
 * Fetches all employee records matching the active query filters across pages
 * so exports include the full filtered dataset rather than only the current table page.
 */
export async function fetchAllEmployeesForExport(
  baseQuery: Omit<IEmployeeListQuery, "page" | "limit">,
): Promise<IEmployee[]> {
  const allEmployees: IEmployee[] = []
  let page = 1

  while (page <= EMPLOYEE_EXPORT_MAX_PAGES) {
    const response = await employeeApi.list({
      ...baseQuery,
      page,
      limit: EMPLOYEE_EXPORT_BATCH_SIZE,
    })
    allEmployees.push(...response.data)

    if (page >= response.meta.totalPages || response.data.length === 0) {
      break
    }
    page += 1
  }

  return allEmployees
}

/** Builds localized spreadsheet column definitions for the employee directory export. */
function buildEmployeeExportColumns(): readonly IExportColumn<IEmployee>[] {
  return [
    {
      header: i18n.t("employees:directoryWizard.list.columns.code"),
      accessor: (emp) => (emp.id ? emp.id.slice(-6).toUpperCase() : ""),
      width: 12,
    },
    {
      header: i18n.t("employees:directoryWizard.list.columns.employee"),
      accessor: (emp) => emp.fullName,
      width: 26,
    },
    {
      header: i18n.t("employees:directoryWizard.editDrawer.accountSection.usernameLabel"),
      accessor: (emp) => emp.username,
      width: 20,
    },
    {
      header: i18n.t("employees:directoryWizard.detailsDrawer.contact.email"),
      accessor: (emp) => emp.email,
      width: 28,
    },
    {
      header: i18n.t("employees:directoryWizard.detailsDrawer.contact.phone"),
      accessor: (emp) => emp.phone ?? "",
      width: 16,
    },
    {
      header: i18n.t("employees:directoryWizard.list.columns.position"),
      accessor: (emp) => emp.positionRel?.name ?? emp.position ?? "",
      width: 22,
    },
    {
      header: i18n.t("employees:directoryWizard.detailsDrawer.organization.employeeType"),
      accessor: (emp) => getEmployeeTypeLabel(emp.employeeType),
      width: 16,
    },
    {
      header: i18n.t("employees:directoryWizard.detailsDrawer.organization.workSchedule"),
      accessor: (emp) => getWorkScheduleTypeLabel(emp.workScheduleType),
      width: 16,
    },
    {
      header: i18n.t("employees:directoryWizard.list.columns.startDate"),
      accessor: (emp) => (emp.startDate ? formatDate(emp.startDate) : ""),
      width: 14,
    },
    {
      header: i18n.t("employees:directoryWizard.list.columns.status"),
      accessor: (emp) => getEmployeeStatusLabel(emp.status),
      width: 16,
    },
  ]
}

/** Exports employee directory records in the requested tabular format (defaults to `.xlsx`). */
export async function exportEmployees(
  employees: readonly IEmployee[],
  format: ExportFormat = EXPORT_FORMAT.XLSX,
): Promise<void> {
  const dateStamp = new Date().toISOString().slice(0, 10)
  await exportTabularData({
    data: employees,
    columns: buildEmployeeExportColumns(),
    filename: `employees_${dateStamp}`,
    format,
    sheetName: i18n.t("employees:directoryWizard.list.pageTitle"),
  })
}

/** Exports social & health insurance employee records in the requested tabular format (defaults to `.xlsx`). */
export async function exportInsurance(
  employees: readonly IEmployee[],
  format: ExportFormat = EXPORT_FORMAT.XLSX,
): Promise<void> {
  const dateStamp = new Date().toISOString().slice(0, 10)
  const columns: readonly IExportColumn<IEmployee>[] = [
    {
      header: i18n.t("employees:contractsInsurance.insuranceTable.columns.code"),
      accessor: (emp) => (emp.id ? emp.id.slice(-6).toUpperCase() : ""),
      width: 12,
    },
    {
      header: i18n.t("employees:contractsInsurance.insuranceTable.columns.employee"),
      accessor: (emp) => emp.fullName,
      width: 26,
    },
    {
      header: i18n.t("employees:contractsInsurance.insuranceTable.columns.socialInsurance"),
      accessor: (emp) => (emp.nationalId ? `79${emp.nationalId.slice(0, 8)}` : ""),
      width: 20,
    },
    {
      header: i18n.t("employees:contractsInsurance.insuranceTable.columns.healthInsurance"),
      accessor: (emp) => (emp.nationalId ? `DN4${emp.nationalId.slice(0, 10)}` : ""),
      width: 22,
    },
    {
      header: i18n.t("employees:contractsInsurance.insuranceTable.columns.status"),
      accessor: () => i18n.t("employees:contractsInsurance.insuranceTable.activeStatus"),
      width: 16,
    },
  ]

  await exportTabularData({
    data: employees,
    columns,
    filename: `insurance_${dateStamp}`,
    format,
    sheetName: i18n.t("employees:contractsInsurance.insurancePage.title"),
  })
}
