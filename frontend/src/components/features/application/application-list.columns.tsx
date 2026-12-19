import { type IDataTableColumn, StatusPill } from "@/components/common"
import { APPLICATION_STATUS, APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { TABLE_COL_WIDTH } from "@/config/table-columns.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IApplicationListItem } from "@/lib/api/application.api"
import { cn } from "@/lib/utils"

import { useMemo } from "react"

type StatusVariant = "success" | "warning" | "danger" | "neutral"

function getApplicationStatusMeta(
  status: string,
  t: ReturnType<typeof useLocale>["t"],
): { label: string; variant: StatusVariant } {
  switch (status) {
    case APPLICATION_STATUS.PENDING:
      return { label: t("application:status.pending"), variant: "warning" }
    case APPLICATION_STATUS.PARTNER_PENDING:
      return { label: t("application:status.partnerPending"), variant: "warning" }
    case APPLICATION_STATUS.APPROVED:
      return { label: t("application:status.approved"), variant: "success" }
    case APPLICATION_STATUS.REJECTED:
      return { label: t("application:status.rejected"), variant: "danger" }
    case APPLICATION_STATUS.CANCELLED:
      return { label: t("application:status.cancelled"), variant: "neutral" }
    default:
      return { label: status, variant: "neutral" }
  }
}

function getApplicationTypeLabel(type: string, t: ReturnType<typeof useLocale>["t"]): string {
  switch (type) {
    case APPLICATION_TYPES.LEAVE.LABEL:
      return t("application:types.leave")
    case APPLICATION_TYPES.OVERTIME.LABEL:
      return t("application:types.overtime")
    case APPLICATION_TYPES.WORK_FROM_HOME.LABEL:
      return t("application:types.workFromHome")
    case APPLICATION_TYPES.SHIFT_SWAP.LABEL:
      return t("application:types.shiftSwap")
    case "BUSINESS_TRIP":
      return t("application:types.businessTrip")
    case APPLICATION_TYPES.LATE_EARLY.LABEL:
      return t("application:types.lateEarly")
    case APPLICATION_TYPES.REGIME.LABEL:
      return t("application:types.regime")
    case APPLICATION_TYPES.RESIGNATION.LABEL:
      return t("application:types.resignation")
    case APPLICATION_TYPES.FORGOT_CARD.LABEL:
      return t("application:types.forgotCard")
    case APPLICATION_TYPES.RECRUITMENT.LABEL:
      return t("application:types.recruitment")
    default:
      return type
  }
}

/**
 * Memoizes the DataTable column definitions for `ApplicationList` based on view mode.
 *
 * @param mode - View context (`mine`, `manage`, or `all`).
 * @returns Configured table columns.
 */
export function useApplicationColumns(mode: "mine" | "manage" | "all") {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  return useMemo(() => {
    const cols: IDataTableColumn<IApplicationListItem>[] = [
      {
        id: "id",
        header: t("application:list.columns.code"),
        width: `${TABLE_COL_WIDTH.CODE}px`,
        minWidth: `${TABLE_COL_WIDTH.CODE}px`,
        sticky: true,
        cell: (app) => (
          <span className={cn(TYPOGRAPHY.CELL_CODE, "font-semibold")}>
            {app.id.substring(0, 8).toUpperCase()}
          </span>
        ),
      },
    ]

    if (mode === "manage" || mode === "all") {
      cols.push(
        {
          id: "employeeFullName",
          header: t("application:list.columns.fullName"),
          width: `${TABLE_COL_WIDTH.EMPLOYEE}px`,
          minWidth: `${TABLE_COL_WIDTH.EMPLOYEE}px`,
          sticky: true,
          cell: (app) => (
            <span
              className={cn(TYPOGRAPHY.CELL_PRIMARY, "truncate")}
              title={app.employee?.fullName}
            >
              {app.employee?.fullName || t("application:list.notAvailable")}
            </span>
          ),
        },
        {
          id: "employeeCode",
          header: t("application:list.columns.employeeCode"),
          width: `${TABLE_COL_WIDTH.CODE}px`,
          minWidth: `${TABLE_COL_WIDTH.CODE}px`,
          cell: (app) => (
            <span className={cn(TYPOGRAPHY.CELL_CODE, "text-primary")}>
              {app.employeeId.substring(0, 10)}
            </span>
          ),
        },
      )
    }

    cols.push(
      {
        id: "type",
        header: t("application:list.columns.type"),
        width: `${TABLE_COL_WIDTH.TYPE}px`,
        minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
        cell: (app) => (
          <span className={TYPOGRAPHY.CELL_PRIMARY}>{getApplicationTypeLabel(app.type, t)}</span>
        ),
      },
      {
        id: "status",
        header: t("application:list.columns.status"),
        width: `${TABLE_COL_WIDTH.STATUS}px`,
        minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
        cell: (app) => {
          const status = getApplicationStatusMeta(app.status, t)
          return <StatusPill label={status.label} variant={status.variant} />
        },
      },
      {
        id: "createdAt",
        header: t("application:list.columns.createdAt"),
        width: `${TABLE_COL_WIDTH.DATE}px`,
        minWidth: `${TABLE_COL_WIDTH.DATE}px`,
        cell: (app) => (
          <span className={TYPOGRAPHY.CELL_DATE}>
            {new Date(app.createdAt).toLocaleDateString(dateLocale)}
          </span>
        ),
      },
      {
        id: "createdBy",
        header: t("application:list.columns.createdBy"),
        width: `${TABLE_COL_WIDTH.TYPE}px`,
        minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
        cell: (app) => (
          <div className="flex flex-col">
            <span className={cn(TYPOGRAPHY.CELL_CODE, "text-primary font-medium")}>
              {app.employeeId.substring(0, 10)}
            </span>
            <span
              className={cn(TYPOGRAPHY.CELL_SECONDARY, "truncate max-w-40")}
              title={app.employee?.fullName}
            >
              {app.employee?.fullName || t("application:list.notAvailable")}
            </span>
          </div>
        ),
      },
      {
        id: "approvedBy",
        header: t("application:list.columns.approvedBy"),
        width: `${TABLE_COL_WIDTH.TYPE}px`,
        minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
        cell: (app) => (
          <span className={cn(TYPOGRAPHY.CELL_SECONDARY, "whitespace-nowrap")}>
            {app.approvedBy?.fullName || app.assignedTo?.fullName || "—"}
          </span>
        ),
      },
    )

    return cols
  }, [dateLocale, mode, t])
}
