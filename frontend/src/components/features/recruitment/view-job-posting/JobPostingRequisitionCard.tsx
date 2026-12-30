import { Badge } from "@/components/ui/badge"
import { useLocale } from "@/hooks/use-locale"
import type { IJobRequisition } from "@/types/recruitment.types"
import { formatCurrency } from "@/utils/formatters"

import { Building2, Clock, Layers, UserCheck, Users, Wallet } from "lucide-react"

/** Props contract for `JobPostingRequisitionCard`. */
export interface IJobPostingRequisitionCardProps {
  requisition?: IJobRequisition | null
}

/**
 * Renders linked requisition summary metadata (department, level, employment type,
 * salary band, headcount, and requester) inside `ViewJobPostingDialog`.
 *
 * @param props - Optional linked job requisition entity (`IJobPostingRequisitionCardProps`).
 */
export function JobPostingRequisitionCard({ requisition }: IJobPostingRequisitionCardProps) {
  const { t } = useLocale()
  const negotiableLabel = t("recruitment:postingsIntake.viewPostingDialog.negotiable")
  const salaryDisplay =
    requisition?.salaryMin || requisition?.salaryMax
      ? `${formatCurrency(requisition.salaryMin) ?? "0 ₫"} - ${formatCurrency(requisition.salaryMax) ?? negotiableLabel}`
      : negotiableLabel

  const formatEmploymentType = (type?: string) => {
    switch (type) {
      case "full_time":
        return t("recruitment:postingsIntake.employmentTypes.full_time")
      case "part_time":
        return t("recruitment:postingsIntake.employmentTypes.part_time")
      case "contractor":
        return t("recruitment:postingsIntake.employmentTypes.contractor")
      case "intern":
        return t("recruitment:postingsIntake.employmentTypes.intern")
      default:
        return type || "—"
    }
  }

  return (
    <div className="rounded-xl bg-card p-4 border border-border space-y-3 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {t("recruitment:postingsIntake.viewPostingDialog.requisitionLabel")}
          </span>
          <h3 className="text-lg font-bold text-foreground mt-0.5">
            {requisition?.title ??
              t("recruitment:postingsIntake.viewPostingDialog.unknownPosition")}
          </h3>
        </div>
        {requisition?.code && (
          <Badge
            variant="outline"
            className="rounded-full font-mono text-xs border-primary/30 text-primary bg-primary/5 font-semibold"
          >
            {requisition.code}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-border/60 text-xs">
        <div className="space-y-1">
          <span className="text-muted-foreground flex items-center gap-1">
            <Building2 className="size-3.5 text-muted-foreground" />{" "}
            {t("recruitment:postingsIntake.viewPostingDialog.department")}
          </span>
          <p className="font-semibold text-foreground">{requisition?.department || "—"}</p>
        </div>
        <div className="space-y-1">
          <span className="text-muted-foreground flex items-center gap-1">
            <Layers className="size-3.5 text-muted-foreground" />{" "}
            {t("recruitment:postingsIntake.viewPostingDialog.level")}
          </span>
          <p className="font-semibold text-foreground">{requisition?.positionLevel || "—"}</p>
        </div>
        <div className="space-y-1">
          <span className="text-muted-foreground flex items-center gap-1">
            <Clock className="size-3.5 text-muted-foreground" />{" "}
            {t("recruitment:postingsIntake.viewPostingDialog.employmentType")}
          </span>
          <p className="font-semibold text-foreground">
            {formatEmploymentType(requisition?.employmentType)}
          </p>
        </div>
        <div className="space-y-1">
          <span className="text-muted-foreground flex items-center gap-1">
            <Wallet className="size-3.5 text-muted-foreground" />{" "}
            {t("recruitment:postingsIntake.viewPostingDialog.salary")}
          </span>
          <p className="font-semibold text-primary">{salaryDisplay}</p>
        </div>
        <div className="space-y-1">
          <span className="text-muted-foreground flex items-center gap-1">
            <Users className="size-3.5 text-muted-foreground" />{" "}
            {t("recruitment:postingsIntake.viewPostingDialog.headcount")}
          </span>
          <p className="font-semibold text-foreground">
            {t("recruitment:postingsIntake.viewPostingDialog.candidatesCount", {
              count: requisition?.headcount ?? 1,
            })}
          </p>
        </div>
        {requisition?.requestedBy?.fullName && (
          <div className="space-y-1">
            <span className="text-muted-foreground flex items-center gap-1">
              <UserCheck className="size-3.5 text-muted-foreground" />{" "}
              {t("recruitment:postingsIntake.viewPostingDialog.createdBy")}
            </span>
            <p className="font-semibold text-foreground">{requisition.requestedBy.fullName}</p>
          </div>
        )}
      </div>
    </div>
  )
}
