import { type IDataTableColumn, StatusPill } from "@/components/common"
import { APPLICATION_STATUS, APPLICATION_TYPE_LABELS } from "@/config/entities/attendance.config"
import { TABLE_COL_WIDTH } from "@/config/table-columns.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import type { IApplicationListItem } from "@/lib/api/application.api"
import { cn } from "@/lib/utils"

import { useMemo } from "react"

type StatusVariant = "success" | "warning" | "danger" | "neutral"

const STATUS_MAP = new Map<string, { label: string; variant: StatusVariant }>([
  [APPLICATION_STATUS.PENDING, { label: "Đang duyệt", variant: "warning" }],
  [APPLICATION_STATUS.PARTNER_PENDING, { label: "Chờ xác nhận đổi ca", variant: "warning" }],
  [APPLICATION_STATUS.APPROVED, { label: "Đã duyệt", variant: "success" }],
  [APPLICATION_STATUS.REJECTED, { label: "Không duyệt", variant: "danger" }],
  [APPLICATION_STATUS.CANCELLED, { label: "Đã hủy", variant: "neutral" }],
])

const APPLICATION_TYPE_MAP = new Map<string, string>(Object.entries(APPLICATION_TYPE_LABELS))

/**
 * Memoizes the DataTable column definitions for `ApplicationList` based on view mode.
 *
 * @param mode - View context (`mine`, `manage`, or `all`).
 * @returns Configured table columns.
 */
export function useApplicationColumns(mode: "mine" | "manage" | "all") {
  return useMemo(() => {
    const cols: IDataTableColumn<IApplicationListItem>[] = [
      {
        id: "id",
        header: "Mã đơn",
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
          header: "Họ và tên",
          width: `${TABLE_COL_WIDTH.EMPLOYEE}px`,
          minWidth: `${TABLE_COL_WIDTH.EMPLOYEE}px`,
          sticky: true,
          cell: (app) => (
            <span
              className={cn(TYPOGRAPHY.CELL_PRIMARY, "truncate")}
              title={app.employee?.fullName}
            >
              {app.employee?.fullName || "N/A"}
            </span>
          ),
        },
        {
          id: "employeeCode",
          header: "Mã nhân sự",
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
        header: "Loại đơn",
        width: `${TABLE_COL_WIDTH.TYPE}px`,
        minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
        cell: (app) => (
          <span className={TYPOGRAPHY.CELL_PRIMARY}>
            {APPLICATION_TYPE_MAP.get(app.type) || app.type}
          </span>
        ),
      },
      {
        id: "status",
        header: "Trạng thái",
        width: `${TABLE_COL_WIDTH.STATUS}px`,
        minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
        cell: (app) => {
          const status = STATUS_MAP.get(app.status)
          return (
            <StatusPill
              label={status?.label || app.status}
              variant={status?.variant || "neutral"}
            />
          )
        },
      },
      {
        id: "createdAt",
        header: "Ngày tạo",
        width: `${TABLE_COL_WIDTH.DATE}px`,
        minWidth: `${TABLE_COL_WIDTH.DATE}px`,
        cell: (app) => (
          <span className={TYPOGRAPHY.CELL_DATE}>
            {new Date(app.createdAt).toLocaleDateString("vi-VN")}
          </span>
        ),
      },
      {
        id: "createdBy",
        header: "Người tạo",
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
              {app.employee?.fullName || "N/A"}
            </span>
          </div>
        ),
      },
      {
        id: "approvedBy",
        header: "Người duyệt",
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
  }, [mode])
}
