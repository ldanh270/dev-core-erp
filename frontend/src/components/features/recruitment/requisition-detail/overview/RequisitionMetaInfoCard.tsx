import { PageCard } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { getEmployeeTypeLabel } from "@/config/entities/employee.config"
import { getRequisitionPriorityLabel } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import { isEmployeeType } from "@/schemas/recruitment.schema"
import type { IJobRequisition } from "@/types/recruitment.types"
import { formatNumber } from "@/utils/formatters"

/** Props contract for `RequisitionMetaInfoCard`. */
export interface IRequisitionMetaInfoCardProps {
  requisition: IJobRequisition
}

/**
 * Pure presentational metadata card listing code, department, employment type,
 * priority badge, and salary range for a job requisition.
 */
export function RequisitionMetaInfoCard({ requisition }: IRequisitionMetaInfoCardProps) {
  const { t } = useLocale()
  const negotiableLabel = t("recruitment:coreDashboard.requisitionDetail.overview.negotiable")
  const employmentTypeLabel = isEmployeeType(requisition.employmentType)
    ? getEmployeeTypeLabel(requisition.employmentType)
    : requisition.employmentType

  return (
    <PageCard className="border border-border/60 p-6">
      <h3 className="mb-4 border-b border-border pb-2 text-base font-bold text-foreground">
        {t("recruitment:coreDashboard.requisitionDetail.overview.metaInfoTitle")}
      </h3>
      <div className="space-y-3 text-xs">
        <div className="flex justify-between border-b border-border/40 pb-2">
          <span className="font-medium text-muted-foreground">
            {t("recruitment:coreDashboard.requisitionDetail.overview.codeLabel")}
          </span>
          <span className="font-mono font-bold text-foreground">{requisition.code}</span>
        </div>
        <div className="flex justify-between border-b border-border/40 pb-2">
          <span className="font-medium text-muted-foreground">
            {t("recruitment:coreDashboard.requisitionDetail.overview.departmentLabel")}
          </span>
          <span className="font-semibold text-foreground">
            {requisition.department ||
              t("recruitment:coreDashboard.requisitionDetail.overview.noDepartment")}
          </span>
        </div>
        <div className="flex justify-between border-b border-border/40 pb-2">
          <span className="font-medium text-muted-foreground">
            {t("recruitment:coreDashboard.requisitionDetail.overview.employmentTypeLabel")}
          </span>
          <span className="font-semibold text-foreground">{employmentTypeLabel}</span>
        </div>
        <div className="flex justify-between border-b border-border/40 pb-2">
          <span className="font-medium text-muted-foreground">
            {t("recruitment:coreDashboard.requisitionDetail.overview.priorityLabel")}
          </span>
          <Badge variant="outline" className="rounded-full text-[10px] font-bold uppercase">
            {getRequisitionPriorityLabel(requisition.priority)}
          </Badge>
        </div>
        <div className="flex justify-between border-b border-border/40 pb-2">
          <span className="font-medium text-muted-foreground">
            {t("recruitment:coreDashboard.requisitionDetail.overview.estimatedSalaryLabel")}
          </span>
          <span className="font-semibold text-foreground">
            {requisition.salaryMin
              ? `${formatNumber(requisition.salaryMin)} - ${requisition.salaryMax != null ? formatNumber(requisition.salaryMax) : negotiableLabel}`
              : negotiableLabel}
          </span>
        </div>
      </div>
    </PageCard>
  )
}
