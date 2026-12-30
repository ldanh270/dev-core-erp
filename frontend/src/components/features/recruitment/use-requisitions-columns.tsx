import type { IDataTableColumn } from "@/components/common"
import { StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import {
  REQUISITION_STATUS,
  getRequisitionPriorityBadgeVariant,
  getRequisitionPriorityLabel,
  getRequisitionStatusLabel,
  getRequisitionStatusVariant,
} from "@/config/entities/recruitment.config"
import { getTableColWidthPx } from "@/config/table-columns.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import type { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"
import { cn } from "@/lib/utils"
import type { IJobRequisition } from "@/types/recruitment.types"
import { formatCurrency, formatDate as formatDateUtil } from "@/utils/formatters"

import { RequisitionRowActions } from "./RequisitionRowActions"

type TranslateFn = ReturnType<typeof useLocale>["t"]

function formatCurrencyRange(requisition: IJobRequisition, t: TranslateFn): string {
  if (requisition.salaryMin && requisition.salaryMax)
    return `${formatCurrency(requisition.salaryMin)} – ${formatCurrency(requisition.salaryMax)}`
  return requisition.salaryMin
    ? t("recruitment:coreDashboard.requisitions.salaryFrom", {
        amount: formatCurrency(requisition.salaryMin),
      })
    : t("recruitment:coreDashboard.requisitions.salaryUnspecified")
}

function formatDate(value?: string | null): string {
  return value ? formatDateUtil(value) : "—"
}

export interface IRequisitionsColumnsOptions {
  hasPermission: (permission: string) => boolean
  employeeId?: string | null
  onViewDetails: (id: string) => void
  onEdit: (requisition: IJobRequisition) => void
  t: TranslateFn
}

/**
 * Hook / Factory function defining data table column schema for job requisitions.
 */
export function getRequisitionsColumns({
  hasPermission,
  employeeId,
  onViewDetails,
  onEdit,
  t,
}: IRequisitionsColumnsOptions): IDataTableColumn<IJobRequisition>[] {
  return [
    {
      id: "code",
      header: t("recruitment:coreDashboard.requisitions.columns.code"),
      width: getTableColWidthPx("CODE"),
      minWidth: getTableColWidthPx("CODE"),
      sticky: true,
      cell: (requisition) => (
        <button
          onClick={() => {
            routerNavigate(`/recruitment/requisitions/${requisition.id}/overview`)
          }}
          className={cn(
            TYPOGRAPHY.CELL_CODE,
            "text-primary hover:underline focus-visible:outline-none text-left",
          )}
        >
          {requisition.code}
        </button>
      ),
    },
    {
      id: "title",
      header: t("recruitment:coreDashboard.requisitions.columns.title"),
      width: getTableColWidthPx("TITLE"),
      minWidth: getTableColWidthPx("TITLE"),
      sticky: true,
      cell: (requisition) => (
        <div className="min-w-0 max-w-60">
          <button
            onClick={() => {
              routerNavigate(`/recruitment/requisitions/${requisition.id}/overview`)
            }}
            className={cn(
              TYPOGRAPHY.CELL_PRIMARY,
              "text-left hover:text-primary hover:underline transition-colors focus-visible:outline-none block truncate w-full",
            )}
            title={requisition.title}
          >
            {requisition.title}
          </button>
          <div className={cn(TYPOGRAPHY.CELL_SECONDARY, "mt-1 flex items-center gap-1.5")}>
            <span className="truncate">
              {requisition.department || t("recruitment:coreDashboard.requisitions.noDepartment")}
            </span>
            {requisition.positionLevel && (
              <>
                <span aria-hidden className="shrink-0">
                  •
                </span>
                <span className="shrink-0">{requisition.positionLevel}</span>
              </>
            )}
            <Badge
              variant={getRequisitionPriorityBadgeVariant(requisition.priority)}
              className="rounded-full px-2 py-0 text-[10px] shrink-0"
            >
              {getRequisitionPriorityLabel(requisition.priority)}
            </Badge>
          </div>
        </div>
      ),
    },
    {
      id: "salary",
      header: t("recruitment:coreDashboard.requisitions.columns.salary"),
      width: getTableColWidthPx("SCHEDULE"),
      minWidth: getTableColWidthPx("SCHEDULE"),
      hideBelow: "lg",
      cell: (requisition) => (
        <span className={TYPOGRAPHY.CELL_CURRENCY}>{formatCurrencyRange(requisition, t)}</span>
      ),
    },
    {
      id: "targetHireDate",
      header: t("recruitment:coreDashboard.requisitions.columns.targetHireDate"),
      width: getTableColWidthPx("DATE"),
      minWidth: getTableColWidthPx("DATE"),
      hideBelow: "xl",
      cell: (requisition) => (
        <span className={TYPOGRAPHY.CELL_DATE}>{formatDate(requisition.targetHireDate)}</span>
      ),
    },
    {
      id: "approver",
      header: t("recruitment:coreDashboard.requisitions.columns.approver"),
      width: getTableColWidthPx("EMPLOYEE"),
      minWidth: getTableColWidthPx("EMPLOYEE"),
      hideBelow: "md",
      cell: (requisition) => (
        <div className="min-w-0 truncate">
          <p className={TYPOGRAPHY.CELL_PRIMARY}>
            {requisition.approver?.fullName ??
              t("recruitment:coreDashboard.requisitions.unassigned")}
          </p>
          <p className={TYPOGRAPHY.CELL_SECONDARY}>{requisition.approver?.position ?? ""}</p>
        </div>
      ),
    },
    {
      id: "status",
      header: t("recruitment:coreDashboard.requisitions.columns.status"),
      width: getTableColWidthPx("STATUS"),
      minWidth: getTableColWidthPx("STATUS"),
      cell: (requisition) => (
        <StatusPill
          label={getRequisitionStatusLabel(requisition.status)}
          variant={getRequisitionStatusVariant(requisition.status)}
        />
      ),
    },
    {
      id: "actions",
      header: "",
      width: getTableColWidthPx("ACTIONS"),
      minWidth: getTableColWidthPx("ACTIONS"),
      align: "right",
      cell: (requisition) => (
        <RequisitionRowActions
          requisition={requisition}
          canCreateJd={hasPermission("recruitment.jd.create")}
          canSubmit={hasPermission("recruitment.update") && Boolean(requisition.approverId)}
          canApprove={
            hasPermission("recruitment.requisition.approve") &&
            Boolean(requisition.approverId) &&
            requisition.approverId === employeeId
          }
          canEdit={
            hasPermission("recruitment.update") &&
            (requisition.status === REQUISITION_STATUS.DRAFT ||
              requisition.status === REQUISITION_STATUS.PENDING_APPROVAL)
          }
          onViewDetails={onViewDetails}
          onEdit={onEdit}
        />
      ),
    },
  ]
}
