import {
  type IDataTableColumn,
  StatusPill,
  TABLE_COL_WIDTH,
  getTableColWidthPx,
} from "@/components/common"
import {
  getEmployeeStatusLabel,
  getEmployeeStatusVariant,
  getEmployeeTypeLabel,
  getWorkScheduleTypeLabel,
} from "@/config/entities/employee.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IEmployee } from "@/types/employee.types"

import { useMemo } from "react"

import { User } from "lucide-react"

import { EmployeeTableActionsCell } from "./EmployeeTableActionsCell"

export interface IUseEmployeeListColumnsProps {
  isAdminOrManager: boolean
  onDelete: (id: string) => void
  onReinstate: (id: string) => void
  onUnlock: (id: string) => void
  onEdit: (employee: IEmployee) => void
  onView: (id: string) => void
}

/**
 * Generates table column definitions and action handlers for the employee master list.
 */
export function useEmployeeListColumns({
  isAdminOrManager,
  onDelete,
  onReinstate,
  onUnlock,
  onEdit,
  onView,
}: IUseEmployeeListColumnsProps): IDataTableColumn<IEmployee>[] {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  return useMemo(
    () => [
      {
        id: "employee",
        header: t("employees:directoryWizard.list.columns.employee"),
        width: getTableColWidthPx("EMPLOYEE"),
        minWidth: `${TABLE_COL_WIDTH.EMPLOYEE}px`,
        sticky: true,
        cell: (employee) => (
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-9 rounded-full bg-muted flex items-center justify-center shrink-0 border border-border">
              <User className="size-4 text-muted-foreground" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center">
              <p
                onClick={() => {
                  onView(employee.id)
                }}
                className="font-medium text-sm leading-5 text-foreground hover:text-primary transition-colors cursor-pointer truncate"
                title={employee.fullName}
              >
                {employee.fullName}
              </p>
              <p
                className="text-xs leading-4 text-muted-foreground truncate"
                title={employee.username}
              >
                {employee.username}
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "code",
        header: t("employees:directoryWizard.list.columns.code"),
        width: getTableColWidthPx("CODE"),
        minWidth: `${TABLE_COL_WIDTH.CODE}px`,
        sticky: true,
        cell: (employee) => (
          <span
            className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-muted text-muted-foreground inline-block truncate"
            title={employee.id ? employee.id.slice(-6).toUpperCase() : "—"}
          >
            {employee.id ? employee.id.slice(-6).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        id: "position",
        header: t("employees:directoryWizard.list.columns.position"),
        width: getTableColWidthPx("POSITION"),
        minWidth: `${TABLE_COL_WIDTH.POSITION}px`,
        cell: (employee) => (
          <div className="min-w-0 flex flex-col justify-center">
            <p
              className="text-sm font-medium leading-5 text-foreground truncate"
              title={employee.position || ""}
            >
              {employee.position || "—"}
            </p>
            <p
              className="text-xs leading-4 text-muted-foreground truncate"
              title={employee.role || ""}
            >
              {employee.role || "—"}
            </p>
          </div>
        ),
      },
      {
        id: "contact",
        header: t("employees:directoryWizard.list.columns.contact"),
        width: getTableColWidthPx("CONTACT"),
        minWidth: `${TABLE_COL_WIDTH.CONTACT}px`,
        cell: (employee) => (
          <div className="min-w-0 flex flex-col justify-center">
            <p
              className="text-sm font-medium leading-5 text-foreground truncate"
              title={employee.phone || "—"}
            >
              {employee.phone || "—"}
            </p>
            <p className="text-xs leading-4 text-muted-foreground truncate" title={employee.email}>
              {employee.email}
            </p>
          </div>
        ),
      },
      {
        id: "startDate",
        header: t("employees:directoryWizard.list.columns.startDate"),
        width: getTableColWidthPx("DATE"),
        minWidth: `${TABLE_COL_WIDTH.DATE}px`,
        hideBelow: "lg",
        cell: (employee) => {
          const dateStr = employee.startDate
            ? new Date(employee.startDate).toLocaleDateString(dateLocale)
            : "—"
          return (
            <span
              className="text-sm text-muted-foreground font-medium whitespace-nowrap"
              title={dateStr}
            >
              {dateStr}
            </span>
          )
        },
      },
      {
        id: "contract",
        header: t("employees:directoryWizard.list.columns.contract"),
        width: getTableColWidthPx("TYPE"),
        minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
        hideBelow: "lg",
        cell: (employee) => {
          const typeLabel = getEmployeeTypeLabel(employee.employeeType)
          const scheduleLabel = getWorkScheduleTypeLabel(employee.workScheduleType)
          return (
            <div className="min-w-0 flex flex-col justify-center">
              <p
                className="text-sm font-medium leading-5 text-foreground truncate"
                title={typeLabel}
              >
                {typeLabel}
              </p>
              <p className="text-xs leading-4 text-muted-foreground truncate" title={scheduleLabel}>
                {scheduleLabel}
              </p>
            </div>
          )
        },
      },
      {
        id: "status",
        header: t("employees:directoryWizard.list.columns.status"),
        width: getTableColWidthPx("STATUS"),
        minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
        cell: (employee) => (
          <StatusPill
            label={getEmployeeStatusLabel(employee.status)}
            variant={getEmployeeStatusVariant(employee.status)}
          />
        ),
      },
      {
        id: "actions",
        header: t("employees:directoryWizard.list.columns.actions"),
        align: "center",
        width: getTableColWidthPx("ACTIONS"),
        minWidth: `${TABLE_COL_WIDTH.ACTIONS}px`,
        cell: (employee) => (
          <EmployeeTableActionsCell
            employee={employee}
            isAdminOrManager={isAdminOrManager}
            onDelete={onDelete}
            onReinstate={onReinstate}
            onUnlock={onUnlock}
            onEdit={onEdit}
          />
        ),
      },
    ],
    [dateLocale, isAdminOrManager, onDelete, onEdit, onReinstate, onUnlock, onView, t],
  )
}
