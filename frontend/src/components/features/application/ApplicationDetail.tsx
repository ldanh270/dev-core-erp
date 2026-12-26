import { AppDrawer, StatusPill } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { APPLICATION_STATUS, APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { LEAVE_QUERY_KEYS } from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import { type IApplication, applicationApi } from "@/lib/api/application.api"
import { toast } from "@/lib/toast"
import { minutesToTime } from "@/lib/utils"
import { useAuthStore } from "@/store/auth-store"

import { useState } from "react"

import { useQueryClient } from "@tanstack/react-query"
import { Check, ExternalLink, FileCheck2, Paperclip, RotateCcw, X } from "lucide-react"

function getDetailStatusLabel(status: string, t: ReturnType<typeof useLocale>["t"]): string {
  switch (status) {
    case APPLICATION_STATUS.PENDING:
      return t("application:status.pending")
    case APPLICATION_STATUS.PARTNER_PENDING:
      return t("application:status.partnerPending")
    case APPLICATION_STATUS.APPROVED:
      return t("application:status.approved")
    case APPLICATION_STATUS.REJECTED:
      return t("application:status.rejected")
    case APPLICATION_STATUS.CANCELLED:
      return t("application:status.cancelled")
    default:
      return status
  }
}

export function ApplicationDetailFooterActions({
  application,
  mode,
  onClose,
  onApprove,
  onReject,
  onSwapConfirm,
  onSwapReject,
  onRevokeMutated,
}: {
  application: IApplication | null
  mode: "mine" | "manage" | "all"
  onClose: () => void
  onApprove?: (app: IApplication) => void
  onReject?: (app: IApplication) => void
  onSwapConfirm?: (app: IApplication) => void
  onSwapReject?: (app: IApplication) => void
  onRevokeMutated?: () => void
}) {
  const { t } = useLocale()
  const { hasAnyPermission } = usePermission()
  const currentUserId = useAuthStore((state) => state.user?.id)
  const queryClient = useQueryClient()
  const [isRevokeBusy, setIsRevokeBusy] = useState(false)

  const isPending = application?.status === APPLICATION_STATUS.PENDING
  const isPartnerPending = application?.status === APPLICATION_STATUS.PARTNER_PENDING
  const isApprovedLeave =
    application?.type?.toUpperCase() === APPLICATION_TYPES.LEAVE.LABEL &&
    application?.status === APPLICATION_STATUS.APPROVED
  const isRevokePending = application?.revokeStatus === "PENDING"
  const isOwner = Boolean(application && currentUserId === application.employeeId)
  const canRequestRevoke =
    isApprovedLeave &&
    !isRevokePending &&
    (isOwner ||
      hasAnyPermission(["leave.balance.adjust", "leave.revoke.approve", "application.approve.all"]))
  const canReviewRevoke =
    isApprovedLeave &&
    isRevokePending &&
    !isOwner &&
    hasAnyPermission([
      "leave.revoke.approve",
      "application.approve.all",
      "application.approve.subordinates",
      "application.approve",
    ])

  const handleRequestRevoke = async () => {
    if (!application) return
    const reason = window.prompt(t("leave:revoke.reasonPrompt"))
    if (!reason || reason.trim().length < 5) return
    setIsRevokeBusy(true)
    try {
      await applicationApi.requestRevoke(application.id, reason.trim())
      toast.success(t("leave:revoke.requestSuccess"))
      void queryClient.invalidateQueries({ queryKey: LEAVE_QUERY_KEYS.ALL })
      onRevokeMutated?.()
      onClose()
    } catch (err) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message ?? "Failed to request revocation"
      toast.error(msg)
    } finally {
      setIsRevokeBusy(false)
    }
  }

  const handleApproveRevoke = async () => {
    if (!application) return
    setIsRevokeBusy(true)
    try {
      await applicationApi.approveRevoke(application.id)
      toast.success(t("leave:revoke.approveSuccess"))
      void queryClient.invalidateQueries({ queryKey: LEAVE_QUERY_KEYS.ALL })
      onRevokeMutated?.()
      onClose()
    } catch (err) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message ?? "Failed to approve revocation"
      toast.error(msg)
    } finally {
      setIsRevokeBusy(false)
    }
  }

  const handleRejectRevoke = async () => {
    if (!application) return
    const rejectReason = window.prompt(t("leave:revoke.rejectPrompt"))
    if (!rejectReason || rejectReason.trim().length < 5) return
    setIsRevokeBusy(true)
    try {
      await applicationApi.rejectRevoke(application.id, rejectReason.trim())
      toast.success(t("leave:revoke.rejectSuccess"))
      onRevokeMutated?.()
      onClose()
    } catch (err) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message ?? "Failed to reject revocation"
      toast.error(msg)
    } finally {
      setIsRevokeBusy(false)
    }
  }

  return (
    <>
      <Button type="button" variant="outline" onClick={onClose}>
        {t("common:actions.close")}
      </Button>
      {application && mode === "manage" && isPending && (
        <>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onReject?.(application)}
            className="gap-2 font-semibold"
          >
            <X size={16} />
            {t("application:detail.actions.reject")}
          </Button>
          <Button
            type="button"
            onClick={() => onApprove?.(application)}
            className="gap-2 font-semibold"
          >
            <Check size={16} />
            {t("application:detail.actions.approve")}
          </Button>
        </>
      )}
      {application && mode === "manage" && isPartnerPending && (
        <>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onSwapReject?.(application)}
            className="gap-2 font-semibold"
          >
            <X size={16} />
            {t("application:detail.actions.swapReject")}
          </Button>
          <Button
            type="button"
            onClick={() => onSwapConfirm?.(application)}
            className="gap-2 font-semibold"
          >
            <Check size={16} />
            {t("application:detail.actions.swapConfirm")}
          </Button>
        </>
      )}
      {canRequestRevoke && (
        <Button
          type="button"
          variant="outline"
          disabled={isRevokeBusy}
          onClick={() => {
            void handleRequestRevoke()
          }}
          className="gap-2 font-semibold"
        >
          <RotateCcw size={15} />
          {t("leave:revoke.requestBtn")}
        </Button>
      )}
      {canReviewRevoke && (
        <>
          <Button
            type="button"
            variant="destructive"
            disabled={isRevokeBusy}
            onClick={() => {
              void handleRejectRevoke()
            }}
            className="gap-2 font-semibold"
          >
            <X size={16} />
            {t("leave:revoke.rejectBtn")}
          </Button>
          <Button
            type="button"
            disabled={isRevokeBusy}
            onClick={() => {
              void handleApproveRevoke()
            }}
            className="gap-2 font-semibold"
          >
            <Check size={16} />
            {t("leave:revoke.approveBtn")}
          </Button>
        </>
      )}
    </>
  )
}

function ApplicationGeneralInfoCard({ application }: { application: IApplication }) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
  const documentUrl =
    application.leaveDetail?.documentUrl ||
    application.forgotCardDetail?.documentUrl ||
    application.regimeDetail?.documentUrl

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="px-6 py-4 border-b border-border bg-muted/30">
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          {t("application:detail.generalInfoTitle")}
        </h2>
      </div>
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground font-medium">
            {t("application:detail.fields.code")}
          </span>
          <span className="text-sm font-semibold text-foreground">
            {application.id.toUpperCase()}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground font-medium">
            {t("application:detail.fields.createdAt")}
          </span>
          <span className="text-sm font-semibold text-foreground">
            {new Date(application.createdAt).toLocaleDateString(dateLocale)}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground font-medium">
            {t("application:detail.fields.requester")}
          </span>
          <span className="text-sm font-semibold text-primary">
            {application.employeeId.substring(0, 10)} -{" "}
            {application.employee?.fullName || t("application:list.notAvailable")}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-muted-foreground text-xs font-medium">
            {t("application:detail.fields.approver")}
          </span>
          <span className="text-foreground font-semibold mt-1">
            {application.approvedBy?.fullName ||
              application.assignedTo?.fullName ||
              t("application:detail.fields.unassigned")}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground font-medium">
            {t("application:detail.fields.approvedAt")}
          </span>
          <span className="text-sm font-semibold text-foreground">
            {application.status !== APPLICATION_STATUS.PENDING &&
            application.status !== APPLICATION_STATUS.CANCELLED
              ? new Date(application.updatedAt).toLocaleDateString(dateLocale)
              : "-"}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground font-medium">
            {t("application:detail.fields.position")}
          </span>
          <span className="text-sm font-semibold text-foreground">
            {t("application:detail.fields.employeeRole")}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground font-medium">
            {t("application:detail.fields.status")}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill
              label={getDetailStatusLabel(application.status, t)}
              variant={
                application.status === APPLICATION_STATUS.APPROVED
                  ? "success"
                  : application.status === APPLICATION_STATUS.REJECTED
                    ? "danger"
                    : application.status === APPLICATION_STATUS.PARTNER_PENDING ||
                        application.status === APPLICATION_STATUS.PENDING
                      ? "warning"
                      : "neutral"
              }
            />
            {application.revokeStatus === "PENDING" ? (
              <StatusPill label={t("leave:revoke.pendingBadge")} variant="warning" />
            ) : application.revokeStatus === "REJECTED" ? (
              <StatusPill label={t("leave:revoke.rejectedBadge")} variant="danger" />
            ) : null}
          </div>
        </div>
        {application.status === APPLICATION_STATUS.REJECTED && application.rejectReason && (
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <span className="text-xs text-muted-foreground font-medium">
              {t("application:detail.fields.rejectReason")}
            </span>
            <span className="text-sm font-semibold text-foreground wrap-break-word whitespace-pre-wrap">
              {application.rejectReason}
            </span>
          </div>
        )}

        {documentUrl && (
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <span className="text-xs text-muted-foreground font-medium">
              {t("application:detail.fields.attachment")}
            </span>
            <a
              href={documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-primary hover:underline flex items-center gap-1.5 w-fit"
            >
              <Paperclip size={14} /> {t("application:detail.fields.viewAttachment")}
            </a>
          </div>
        )}
      </div>
    </section>
  )
}

function renderDetailTable(type: string, t: ReturnType<typeof useLocale>["t"]) {
  switch (type) {
    case "leave":
      return (
        <>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.fromDate")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.toDate")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left w-full">
            {t("application:detail.table.reason")}
          </th>
        </>
      )
    case "forgot_card":
      return (
        <>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.workDate")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.checkIn")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.checkOut")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left w-full">
            {t("application:detail.table.reason")}
          </th>
        </>
      )
    case "regime":
      return (
        <>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.regimeType")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.lateEarlyTime")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left w-full">
            {t("application:detail.table.reason")}
          </th>
        </>
      )
    case "recruitment":
      return (
        <>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.recruitmentPosition")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.quantity")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left w-full">
            {t("application:detail.table.requirements")}
          </th>
        </>
      )
    case "overtime":
    case "late_early":
    case "shift_swap":
    case "work_from_home":
    default:
      return (
        <>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.fromDate")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.toDate")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left w-full">
            {t("application:detail.table.detailsOrReason")}
          </th>
        </>
      )
  }
}

function renderDetailRow(
  application: IApplication,
  t: ReturnType<typeof useLocale>["t"],
  dateLocale: string,
) {
  switch (application.type) {
    case "leave": {
      return (
        <>
          <td className="p-4  text-foreground">
            {new Date(application.startDate).toLocaleDateString(dateLocale)}
          </td>
          <td className="p-4  text-foreground">
            {new Date(application.endDate).toLocaleDateString(dateLocale)}
          </td>
          <td className="p-4  text-foreground">{application.reason || "-"}</td>
        </>
      )
    }
    case "forgot_card": {
      const fc = application.forgotCardDetail
      const fmtTime = (iso?: string | null) => {
        if (!iso) return "—"
        const d = new Date(iso)
        return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
      }
      return (
        <>
          <td className="p-4  text-foreground">
            {new Date(application.startDate).toLocaleDateString(dateLocale)}
          </td>
          <td className="p-4  font-mono text-sm text-foreground">
            {fc?.checkInAt ? fmtTime(fc.checkInAt) : "—"}
          </td>
          <td className="p-4  font-mono text-sm text-foreground">
            {fc?.checkOutAt ? fmtTime(fc.checkOutAt) : "—"}
          </td>
          <td className="p-4  text-foreground">{application.reason || "-"}</td>
        </>
      )
    }
    case "regime": {
      const regime = application.regimeDetail
      return (
        <>
          <td className="p-4  text-foreground whitespace-nowrap">
            <span className="rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary">
              {regime?.regimeCategory?.name || "—"}
            </span>
          </td>
          <td className="p-4  text-foreground whitespace-nowrap">
            {t("application:detail.table.lateEarlySummary", {
              late: regime?.lateMinutes ?? 0,
              early: regime?.earlyMinutes ?? 0,
            })}
          </td>
          <td className="p-4  text-foreground">{application.reason || "-"}</td>
        </>
      )
    }
    case "recruitment": {
      const rec = application.recruitmentDetail
      return (
        <>
          <td className="p-4  text-foreground font-medium">{rec?.positionName || "—"}</td>
          <td className="p-4  text-foreground">{rec?.quantity || 1}</td>
          <td
            className="p-4  text-foreground line-clamp-2 max-w-50"
            title={rec?.requirements || ""}
          >
            {rec?.requirements || "-"}
          </td>
        </>
      )
    }
    default:
      return (
        <>
          <td className="p-4  text-foreground">
            {new Date(application.startDate).toLocaleDateString(dateLocale)}
          </td>
          <td className="p-4  text-foreground">
            {new Date(application.endDate).toLocaleDateString(dateLocale)}
          </td>
          <td className="p-4  text-foreground">{application.reason || "-"}</td>
        </>
      )
  }
}

function ApplicationTimeTableCard({ application }: { application: IApplication }) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="px-6 py-4 border-b border-border bg-muted/30 flex justify-between items-center">
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          {t("application:detail.timeSectionTitle")}
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/10 border-b border-border text-xs uppercase tracking-wider">
            <tr>{renderDetailTable(application.type, t)}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr className="hover:bg-muted/30 transition-colors">
              {renderDetailRow(application, t, dateLocale)}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}

function formatTimestamp(value?: string | null): string {
  if (!value) return "—"
  const date = new Date(value)
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`
}

function ApplicationForgotCardSection({ application }: { application: IApplication }) {
  const { t } = useLocale()
  const fc = application.forgotCardDetail

  return !fc ? null : (
    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border bg-primary/5 px-6 py-4">
        <FileCheck2 size={15} className="text-primary" />
        <h2 className="text-sm font-semibold uppercase tracking-wider text-primary">
          {t("application:detail.forgotCard.sectionTitle")}
        </h2>
      </div>
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
        {fc.employeeShift?.shift && (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground font-medium">
              {t("application:detail.forgotCard.shift")}
            </span>
            <span className="text-sm font-semibold text-foreground">
              {fc.employeeShift.shift.name}
              {" — "}
              {minutesToTime(fc.employeeShift.shift.startTime)}
              {"–"}
              {minutesToTime(fc.employeeShift.shift.endTime)}
            </span>
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground font-medium">
            {t("application:detail.forgotCard.checkIn")}
          </span>
          <span className="text-sm font-semibold font-mono text-foreground">
            {formatTimestamp(fc.checkInAt)}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground font-medium">
            {t("application:detail.forgotCard.checkOut")}
          </span>
          <span className="text-sm font-semibold font-mono text-foreground">
            {formatTimestamp(fc.checkOutAt)}
          </span>
        </div>
        {fc.documentUrl && (
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <span className="text-xs text-muted-foreground font-medium">
              {t("application:detail.forgotCard.evidence")}
            </span>
            <a
              href={fc.documentUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              <ExternalLink size={13} />
              {t("application:detail.forgotCard.viewEvidence")}
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

export interface IApplicationDetailProps {
  isOpen?: boolean
  application: IApplication | null
  isLoading: boolean
  mode: "mine" | "manage" | "all"
  onBack: () => void
  onApprove?: (app: IApplication) => void
  onReject?: (app: IApplication) => void
  onSwapConfirm?: (app: IApplication) => void
  onSwapReject?: (app: IApplication) => void
}

/** Pure body content for an application detail drawer (reusable inside `DataTablePage.detailDrawer`). */
export function ApplicationDetailContent({
  application,
  isLoading,
}: {
  application: IApplication | null
  isLoading: boolean
}) {
  const { t } = useLocale()

  return isLoading || !application ? (
    <div className="space-y-4" aria-label={t("application:detail.loadingAriaLabel")}>
      <Skeleton className="h-48 w-full rounded-card" />
      <Skeleton className="h-64 w-full rounded-card" />
    </div>
  ) : (
    <div className="space-y-section">
      <ApplicationGeneralInfoCard application={application} />
      <ApplicationTimeTableCard application={application} />
      {application.type === "FORGOT_CARD" && (
        <ApplicationForgotCardSection application={application} />
      )}
    </div>
  )
}

/** Standalone right-side sheet wrapper for non-table views. */
export function ApplicationDetail({
  isOpen = true,
  application,
  isLoading,
  mode,
  onBack,
  onApprove,
  onReject,
  onSwapConfirm,
  onSwapReject,
}: IApplicationDetailProps) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  return (
    <AppDrawer
      isOpen={isOpen}
      onClose={onBack}
      title={
        application
          ? t("application:detail.titleWithCode", {
              code: application.id.slice(0, 8).toUpperCase(),
            })
          : t("application:detail.titleFallback")
      }
      description={
        application
          ? `${application.employee?.fullName || t("application:list.notAvailable")} · ${new Date(application.createdAt).toLocaleDateString(dateLocale)}`
          : t("application:detail.loadingDescription")
      }
      widthClassName="w-full sm:max-w-2xl"
      contentClassName="p-modal-body"
      footerActions={
        <ApplicationDetailFooterActions
          application={application}
          mode={mode}
          onClose={onBack}
          onApprove={onApprove}
          onReject={onReject}
          onSwapConfirm={onSwapConfirm}
          onSwapReject={onSwapReject}
        />
      }
    >
      <ApplicationDetailContent application={application} isLoading={isLoading} />
    </AppDrawer>
  )
}
