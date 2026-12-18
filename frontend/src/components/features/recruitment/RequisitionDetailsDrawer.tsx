import { AppDrawer, StatusPill } from "@/components/common"
import { RejectRequisitionDialog } from "@/components/features/recruitment/RejectRequisitionDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  getRequisitionPriorityBadgeVariant,
  getRequisitionPriorityLabel,
  getRequisitionStatusLabel,
  getRequisitionStatusVariant,
} from "@/config/entities/recruitment.config"
import { usePersonalEmployeeId } from "@/hooks/attendance/use-personal-employee-id"
import {
  useApproveRequisition,
  useRequisition,
  useSubmitRequisitionForApproval,
} from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n/i18n.constants"
import { routerNavigate } from "@/lib/router-navigator"
import type { IJobRequisition } from "@/types/recruitment.types"
import { formatCurrency } from "@/utils/formatters"

import { useState } from "react"

import {
  Briefcase,
  Building,
  Calendar,
  Check,
  CheckCircle2,
  DollarSign,
  FilePlus2,
  FileText,
  Gift,
  ListChecks,
  Pencil,
  Send,
  UserCheck,
  Users,
  X,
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
  locale: SupportedLocale,
  t: ReturnType<typeof useLocale>["t"],
): string {
  if (!value) return t("recruitment:coreDashboard.requisitions.notUpdated")
  const intlLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
  return new Intl.DateTimeFormat(intlLocale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value))
}

interface IRequisitionDrawerHeaderProps {
  requisition: IJobRequisition
  canEdit?: boolean | null
  canSubmit?: boolean | null
  canApprove?: boolean | null
  canCreateJd?: boolean
  isSubmitPending?: boolean
  isApprovePending?: boolean
  onEdit?: (requisition: IJobRequisition) => void
  onSubmit: () => void
  onApprove: () => void
  onOpenReject: () => void
  onClose: () => void
}

function RequisitionDrawerHeader({
  requisition,
  canEdit,
  canSubmit,
  canApprove,
  canCreateJd,
  isSubmitPending,
  isApprovePending,
  onEdit,
  onSubmit,
  onApprove,
  onOpenReject,
  onClose,
}: IRequisitionDrawerHeaderProps) {
  const { t } = useLocale()

  return (
    <div className="px-8 pt-14 pb-6 bg-muted/20 border-b border-border">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono bg-background border border-border px-2 py-0.5 rounded text-xs font-semibold text-primary">
              {requisition.code}
            </span>
            <Badge
              variant={getRequisitionPriorityBadgeVariant(requisition.priority)}
              className="rounded-full px-2.5 py-0.5 text-xs"
            >
              {getRequisitionPriorityLabel(requisition.priority)}
            </Badge>
          </div>
          <StatusPill
            label={getRequisitionStatusLabel(requisition.status)}
            variant={getRequisitionStatusVariant(requisition.status)}
          />
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{requisition.title}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {requisition.department ||
              t("recruitment:coreDashboard.requisitionDrawer.noDepartmentSelected")}{" "}
            {requisition.positionLevel
              ? t("recruitment:coreDashboard.requisitionDrawer.levelBullet", {
                  level: requisition.positionLevel,
                })
              : ""}
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2 pt-2 border-t border-border/50 flex-wrap">
          {canEdit && onEdit && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full gap-1.5"
                  onClick={() => {
                    onClose()
                    onEdit(requisition)
                  }}
                >
                  <Pencil size={14} className="text-primary" />{" "}
                  {t("recruitment:coreDashboard.requisitionDrawer.actions.edit")}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {t("recruitment:coreDashboard.requisitionDrawer.actions.editTooltip")}
              </TooltipContent>
            </Tooltip>
          )}

          {canSubmit && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="default"
                  size="sm"
                  className="rounded-full gap-1.5"
                  disabled={isSubmitPending}
                  onClick={onSubmit}
                >
                  <Send size={14} />{" "}
                  {t("recruitment:coreDashboard.requisitionDrawer.actions.submit")}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {t("recruitment:coreDashboard.requisitionDrawer.actions.submitTooltip")}
              </TooltipContent>
            </Tooltip>
          )}

          {canApprove && (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="default"
                    size="sm"
                    className="rounded-full gap-1.5 bg-success text-success-foreground hover:bg-success/90"
                    disabled={isApprovePending}
                    onClick={onApprove}
                  >
                    <Check size={14} />{" "}
                    {t("recruitment:coreDashboard.requisitionDrawer.actions.approve")}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {t("recruitment:coreDashboard.requisitionDrawer.actions.approveTooltip")}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="rounded-full gap-1.5"
                    disabled={isApprovePending}
                    onClick={onOpenReject}
                  >
                    <X size={14} />{" "}
                    {t("recruitment:coreDashboard.requisitionDrawer.actions.reject")}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {t("recruitment:coreDashboard.requisitionDrawer.actions.rejectTooltip")}
                </TooltipContent>
              </Tooltip>
            </>
          )}

          {canCreateJd && requisition.status === "APPROVED" && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full gap-1.5 text-primary border-primary/30 hover:bg-primary/10"
                  onClick={() => {
                    onClose()
                    routerNavigate(
                      `/recruitment/requisitions/${requisition.id}/postings?createPosting=1`,
                    )
                  }}
                >
                  <FilePlus2 size={14} />{" "}
                  {t("recruitment:coreDashboard.requisitionDrawer.actions.createPosting")}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {t("recruitment:coreDashboard.requisitionDrawer.actions.createPostingTooltip")}
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  )
}

function RequisitionDrawerBody({ requisition }: { requisition: IJobRequisition }) {
  const { t, locale } = useLocale()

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
              {formatLocalizedDate(requisition.targetHireDate, locale, t)}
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
                {formatLocalizedDate(requisition.targetCloseDate, locale, t)}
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
          <p className="text-xs leading-relaxed pl-6">{requisition.rejectionReason}</p>
        </section>
      )}

      {requisition.approvedAt && (
        <section className="bg-success/10 border border-success/20 rounded-xl p-4 text-success">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <CheckCircle2 size={16} />{" "}
            {requisition.approvedBy?.fullName
              ? t("recruitment:coreDashboard.requisitionDrawer.sections.approvedAtBy", {
                  date: formatLocalizedDate(requisition.approvedAt, locale, t),
                  name: requisition.approvedBy.fullName,
                })
              : t("recruitment:coreDashboard.requisitionDrawer.sections.approvedAt", {
                  date: formatLocalizedDate(requisition.approvedAt, locale, t),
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
          <div className="border border-border rounded-xl p-4 bg-card text-sm text-foreground whitespace-pre-wrap leading-relaxed">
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
          <div className="border border-border rounded-xl p-4 bg-card text-sm text-foreground whitespace-pre-wrap leading-relaxed">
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
          <div className="border border-border rounded-xl p-4 bg-card text-sm text-foreground whitespace-pre-wrap leading-relaxed">
            {requisition.requirements}
          </div>
        </section>
      )}

      {requisition.benefits && (
        <section>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
            <Gift size={15} /> {t("recruitment:coreDashboard.requisitionDrawer.sections.benefits")}
          </h3>
          <div className="border border-border rounded-xl p-4 bg-card text-sm text-foreground whitespace-pre-wrap leading-relaxed">
            {requisition.benefits}
          </div>
        </section>
      )}
    </div>
  )
}

export interface IRequisitionDetailsDrawerProps {
  requisitionId: string | null
  onClose: () => void
  onEdit?: (requisition: IJobRequisition) => void
}

/**
 * Slide-over drawer presenting comprehensive details of a job requisition,
 * including salary ranges, approver details, candidate schemas, and approval actions.
 */
export function RequisitionDetailsDrawer({
  requisitionId,
  onClose,
  onEdit,
}: IRequisitionDetailsDrawerProps) {
  const { t } = useLocale()
  const { data: requisition, isLoading, error } = useRequisition(requisitionId || "")
  const { hasPermission } = usePermission()
  const employeeId = usePersonalEmployeeId()

  const submitMutation = useSubmitRequisitionForApproval()
  const approveMutation = useApproveRequisition()
  const [isRejectOpen, setIsRejectOpen] = useState(false)

  const canCreateJd = hasPermission("recruitment.jd.create")
  const canSubmit =
    requisition &&
    hasPermission("recruitment.update") &&
    Boolean(requisition.approverId) &&
    requisition.status === "DRAFT"
  const canApprove =
    requisition &&
    hasPermission("recruitment.requisition.approve") &&
    Boolean(requisition.approverId) &&
    requisition.approverId === employeeId &&
    requisition.status === "PENDING_APPROVAL"
  const canEdit =
    requisition &&
    hasPermission("recruitment.update") &&
    (requisition.status === "DRAFT" || requisition.status === "PENDING_APPROVAL")

  return (
    <AppDrawer isOpen={!!requisitionId} onClose={onClose} widthClassName="w-full sm:max-w-[50vw]">
      <TooltipProvider>
        {isLoading && (
          <div className="p-8 space-y-8 animate-in fade-in duration-300 mt-6">
            <div className="space-y-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-5 w-40" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full col-span-2 rounded-xl" />
            </div>
          </div>
        )}

        {!isLoading && (error || (!requisition && requisitionId)) && (
          <div className="p-8 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
            <h2 className="text-lg font-medium text-destructive mb-1">
              {t("recruitment:coreDashboard.requisitionDrawer.notFound.title")}
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              {t("recruitment:coreDashboard.requisitionDrawer.notFound.description")}
            </p>
            <Button onClick={onClose} variant="outline" size="sm" className="rounded-full">
              {t("recruitment:coreDashboard.requisitionDrawer.notFound.close")}
            </Button>
          </div>
        )}

        {!isLoading && requisition && (
          <div className="animate-in fade-in duration-300">
            <RequisitionDrawerHeader
              requisition={requisition}
              canEdit={canEdit}
              canSubmit={canSubmit}
              canApprove={canApprove}
              canCreateJd={canCreateJd}
              isSubmitPending={submitMutation.isPending}
              isApprovePending={approveMutation.isPending}
              onEdit={onEdit}
              onSubmit={() => submitMutation.mutate(requisition.id)}
              onApprove={() =>
                approveMutation.mutate({
                  id: requisition.id,
                  data: { approved: true },
                })
              }
              onOpenReject={() => {
                setIsRejectOpen(true)
              }}
              onClose={onClose}
            />
            <RequisitionDrawerBody requisition={requisition} />
          </div>
        )}
      </TooltipProvider>

      <RejectRequisitionDialog
        requisitionCode={requisition?.code ?? ""}
        open={isRejectOpen}
        pending={approveMutation.isPending}
        onOpenChange={setIsRejectOpen}
        onConfirm={(comment) => {
          if (requisition) {
            approveMutation.mutate(
              { id: requisition.id, data: { approved: false, comment } },
              {
                onSuccess: () => {
                  setIsRejectOpen(false)
                },
              },
            )
          }
        }}
      />
    </AppDrawer>
  )
}
