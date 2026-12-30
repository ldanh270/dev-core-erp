import { useLocale } from "@/hooks/use-locale"
import type { IJobRequisition } from "@/types/recruitment.types"
import { formatCurrency, formatDateWithOptions } from "@/utils/formatters"

import {
  Briefcase,
  Building,
  Calendar,
  CheckCircle2,
  DollarSign,
  FileText,
  Gift,
  ListChecks,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react"

function formatCurrencyRange(
  salaryMin: number | null,
  salaryMax: number | null,
  t: ReturnType<typeof useLocale>["t"],
): string {
  if (salaryMin && salaryMax) return `${formatCurrency(salaryMin)} – ${formatCurrency(salaryMax)}`
  return salaryMin
    ? t("recruitment:coreDashboard.requisitions.salaryFrom", {
        amount: formatCurrency(salaryMin),
      })
    : t("recruitment:coreDashboard.requisitions.salaryUnspecified")
}

function formatLocalizedDate(
  value: string | null | undefined,
  t: ReturnType<typeof useLocale>["t"],
): string {
  if (!value) return t("recruitment:coreDashboard.requisitions.notUpdated")
  return formatDateWithOptions(value, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

/** Props contract for `RequisitionDrawerBody`. */
export interface IRequisitionDrawerBodyProps {
  requisition: IJobRequisition
}

/**
 * Renders the budget grid, approval timeline, verdict banner, and rich narrative blocks
 * inside `RequisitionDetailsDrawer`.
 */
export function RequisitionDrawerBody({ requisition }: IRequisitionDrawerBodyProps) {
  const { t } = useLocale()

  return (
    <div className="p-8 space-y-8">
      {/* Bento Grid Metrics */}
      <section>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          {t("recruitment:coreDashboard.requisitionDrawer.sections.positionAndBudget")}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="border border-border rounded-xl p-4 bg-card">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Briefcase size={14} />
              <span className="text-xs font-medium">
                {t("recruitment:coreDashboard.requisitionDrawer.sections.positionTitle")}
              </span>
            </div>
            <div className="text-sm font-semibold text-foreground pl-6">{requisition.title}</div>
          </div>

          <div className="border border-border rounded-xl p-4 bg-card">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Building size={14} />
              <span className="text-xs font-medium">
                {t("recruitment:coreDashboard.requisitionDrawer.sections.department")}
              </span>
            </div>
            <div className="text-sm font-semibold text-foreground pl-6">
              {requisition.department || "—"}
            </div>
          </div>

          <div className="border border-border rounded-xl p-4 bg-card">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Users size={14} />
              <span className="text-xs font-medium">
                {t("recruitment:coreDashboard.requisitionDrawer.sections.targetHeadcount")}
              </span>
            </div>
            <div className="text-sm font-semibold text-foreground pl-6">
              {t("recruitment:coreDashboard.requisitionDrawer.sections.headcountPeople", {
                count: requisition.headcount,
              })}
            </div>
          </div>

          <div className="border border-border rounded-xl p-4 bg-card">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <DollarSign size={14} />
              <span className="text-xs font-medium">
                {t("recruitment:coreDashboard.requisitionDrawer.sections.estimatedBudget")}
              </span>
            </div>
            <div className="text-sm font-semibold text-foreground pl-6">
              {formatCurrencyRange(requisition.salaryMin, requisition.salaryMax, t)}
            </div>
          </div>
        </div>
      </section>

      {/* Progress & Approver Info */}
      <section>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          {t("recruitment:coreDashboard.requisitionDrawer.sections.timelineAndApproval")}
        </h3>
        <div className="border border-border rounded-xl bg-card overflow-hidden divide-y divide-border">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <UserCheck size={16} />
              <span className="text-xs">
                {t("recruitment:coreDashboard.requisitionDrawer.sections.requestedBy")}
              </span>
            </div>
            <span className="text-sm font-medium">{requisition.requestedBy?.fullName ?? "—"}</span>
          </div>

          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <UserCheck size={16} />
              <span className="text-xs">
                {t("recruitment:coreDashboard.requisitionDrawer.sections.approver")}
              </span>
            </div>
            <div className="text-right">
              <span className="text-sm font-medium block">
                {requisition.approver?.fullName ??
                  t("recruitment:coreDashboard.requisitions.unassigned")}
              </span>
              {requisition.approver?.position && (
                <span className="text-xs text-muted-foreground">
                  {requisition.approver.position}
                </span>
              )}
            </div>
          </div>

          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Calendar size={16} />
              <span className="text-xs">
                {t("recruitment:coreDashboard.requisitionDrawer.sections.targetHireDate")}
              </span>
            </div>
            <span className="text-sm font-medium">
              {formatLocalizedDate(requisition.targetHireDate, t)}
            </span>
          </div>

          {requisition.targetCloseDate && (
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Calendar size={16} />
                <span className="text-xs">
                  {t("recruitment:coreDashboard.requisitionDrawer.sections.targetCloseDate")}
                </span>
              </div>
              <span className="text-sm font-medium">
                {formatLocalizedDate(requisition.targetCloseDate, t)}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Approval status notes (if rejected / approved) */}
      {requisition.rejectionReason && (
        <section className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 text-destructive">
          <div className="flex items-center gap-2 font-semibold text-sm mb-1">
            <XCircle size={16} />{" "}
            {t("recruitment:coreDashboard.requisitionDrawer.sections.rejectionReason")}
          </div>
          <p className="text-xs/relaxed  pl-6">{requisition.rejectionReason}</p>
        </section>
      )}

      {requisition.approvedAt && (
        <section className="bg-success/10 border border-success/20 rounded-xl p-4 text-success">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <CheckCircle2 size={16} />{" "}
            {requisition.approvedBy?.fullName
              ? t("recruitment:coreDashboard.requisitionDrawer.sections.approvedAtBy", {
                  date: formatLocalizedDate(requisition.approvedAt, t),
                  name: requisition.approvedBy.fullName,
                })
              : t("recruitment:coreDashboard.requisitionDrawer.sections.approvedAt", {
                  date: formatLocalizedDate(requisition.approvedAt, t),
                })}
          </div>
        </section>
      )}

      {/* Hiring Reason / Description / Requirements / Benefits */}
      {requisition.reason && (
        <section>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
            <FileText size={15} />{" "}
            {t("recruitment:coreDashboard.requisitionDrawer.sections.hiringReason")}
          </h3>
          <div className="border border-border rounded-xl p-4 bg-card text-sm/relaxed text-foreground whitespace-pre-wrap ">
            {requisition.reason}
          </div>
        </section>
      )}

      {requisition.description && (
        <section>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
            <FileText size={15} />{" "}
            {t("recruitment:coreDashboard.requisitionDrawer.sections.jobDescription")}
          </h3>
          <div className="border border-border rounded-xl p-4 bg-card text-sm/relaxed text-foreground whitespace-pre-wrap ">
            {requisition.description}
          </div>
        </section>
      )}

      {requisition.requirements && (
        <section>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
            <ListChecks size={15} />{" "}
            {t("recruitment:coreDashboard.requisitionDrawer.sections.candidateRequirements")}
          </h3>
          <div className="border border-border rounded-xl p-4 bg-card text-sm/relaxed text-foreground whitespace-pre-wrap ">
            {requisition.requirements}
          </div>
        </section>
      )}

      {requisition.benefits && (
        <section>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
            <Gift size={15} /> {t("recruitment:coreDashboard.requisitionDrawer.sections.benefits")}
          </h3>
          <div className="border border-border rounded-xl p-4 bg-card text-sm/relaxed text-foreground whitespace-pre-wrap ">
            {requisition.benefits}
          </div>
        </section>
      )}
    </div>
  )
}
