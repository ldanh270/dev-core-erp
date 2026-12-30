import { StatusPill } from "@/components/common"
import { APPLICATION_STATUS } from "@/config/entities/attendance.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IApplication } from "@/lib/api/application.api"

import { Paperclip } from "lucide-react"

/** Props contract for `ApplicationGeneralInfoCard`. */
export interface IApplicationGeneralInfoCardProps {
  application: IApplication
}

/**
 * Resolves a localized label for an application lifecycle status token.
 *
 * @param status - Application status code from the API.
 * @param t - Translation helper from `useLocale`.
 * @returns Localized status label, falling back to the raw status token.
 */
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

/**
 * Renders the top general metadata summary card (code, timestamps, requester,
 * approver, status badges, rejection reason, and attachment link) for an application.
 *
 * @param props - Loaded application entity (`IApplicationGeneralInfoCardProps`).
 */
export function ApplicationGeneralInfoCard({ application }: IApplicationGeneralInfoCardProps) {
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
