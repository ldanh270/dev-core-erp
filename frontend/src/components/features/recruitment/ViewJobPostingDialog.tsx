import { StatusPill } from "@/components/common/StatusPill"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  getPostingChannelLabel,
  getPostingStatusLabel,
} from "@/hooks/recruitment/use-job-postings-management"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import { toast } from "@/lib/toast"
import type { IJobPosting, IJobRequisition, IRecruitmentFormField } from "@/types/recruitment.types"
import { formatCurrency, formatDateTime } from "@/utils/formatters"

import { useMemo, useState } from "react"

import {
  Briefcase,
  Building2,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Hash,
  Layers,
  Link2,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react"

function JobPostingHeaderSection({ posting }: { posting: IJobPosting }) {
  const { t, locale } = useLocale()
  const isGoogleForm = posting.channel === "GOOGLE_FORM"

  return (
    <DialogHeader className="space-y-3 pb-2 border-b border-border">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="rounded-full px-3 py-1 bg-primary/10 text-primary border-primary/20 text-xs font-semibold"
          >
            <Globe className="h-3.5 w-3.5 mr-1.5 shrink-0" />
            {getPostingChannelLabel(posting.channel, locale)}
          </Badge>
          <StatusPill
            label={getPostingStatusLabel(posting.status, locale)}
            variant={
              posting.status === "OPEN"
                ? "success"
                : posting.status === "CLOSED"
                  ? "danger"
                  : "neutral"
            }
          />
        </div>
        {isGoogleForm && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{t("recruitment:postingsIntake.viewPostingDialog.connectorLabel")}</span>
            {posting.connectorStatus === "READY" ? (
              <StatusPill
                label={t("recruitment:postingsIntake.connectorStatuses.READY")}
                variant="success"
              />
            ) : posting.connectorStatus === "ERROR" ? (
              <StatusPill
                label={t("recruitment:postingsIntake.connectorStatuses.ERROR")}
                variant="danger"
              />
            ) : (
              <StatusPill
                label={t("recruitment:postingsIntake.connectorStatuses.NOT_CONFIGURED")}
                variant="warning"
              />
            )}
          </div>
        )}
      </div>

      <DialogTitle className="text-xl font-bold text-foreground flex items-center gap-2">
        <Briefcase className="h-5 w-5 text-primary shrink-0" />
        {t("recruitment:postingsIntake.viewPostingDialog.title")}
      </DialogTitle>
    </DialogHeader>
  )
}

function JobPostingRequisitionCard({ requisition }: { requisition?: IJobRequisition | null }) {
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
            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />{" "}
            {t("recruitment:postingsIntake.viewPostingDialog.department")}
          </span>
          <p className="font-semibold text-foreground">{requisition?.department || "—"}</p>
        </div>
        <div className="space-y-1">
          <span className="text-muted-foreground flex items-center gap-1">
            <Layers className="h-3.5 w-3.5 text-muted-foreground" />{" "}
            {t("recruitment:postingsIntake.viewPostingDialog.level")}
          </span>
          <p className="font-semibold text-foreground">{requisition?.positionLevel || "—"}</p>
        </div>
        <div className="space-y-1">
          <span className="text-muted-foreground flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />{" "}
            {t("recruitment:postingsIntake.viewPostingDialog.employmentType")}
          </span>
          <p className="font-semibold text-foreground">
            {formatEmploymentType(requisition?.employmentType)}
          </p>
        </div>
        <div className="space-y-1">
          <span className="text-muted-foreground flex items-center gap-1">
            <Wallet className="h-3.5 w-3.5 text-muted-foreground" />{" "}
            {t("recruitment:postingsIntake.viewPostingDialog.salary")}
          </span>
          <p className="font-semibold text-primary">{salaryDisplay}</p>
        </div>
        <div className="space-y-1">
          <span className="text-muted-foreground flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />{" "}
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
              <UserCheck className="h-3.5 w-3.5 text-muted-foreground" />{" "}
              {t("recruitment:postingsIntake.viewPostingDialog.createdBy")}
            </span>
            <p className="font-semibold text-foreground">{requisition.requestedBy.fullName}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function JobPostingPublicLinkBanner({ postingUrl }: { postingUrl?: string | null }) {
  const { t } = useLocale()
  const [copiedLink, setCopiedLink] = useState(false)

  const handleCopyLink = () => {
    if (!postingUrl) return
    void navigator.clipboard.writeText(postingUrl)
    setCopiedLink(true)
    toast.success(t("recruitment:postingsIntake.viewPostingDialog.copiedLinkToast"))
    setTimeout(() => {
      setCopiedLink(false)
    }, 2000)
  }

  return !postingUrl ? (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-300">
      <p className="font-semibold">
        {t("recruitment:postingsIntake.viewPostingDialog.unpublishedTitle")}
      </p>
      <p className="mt-0.5 text-amber-700/80 dark:text-amber-400/80">
        {t("recruitment:postingsIntake.viewPostingDialog.unpublishedDescriptionBefore")}{" "}
        <strong>{t("recruitment:postingsIntake.postingActions.publish")}</strong>{" "}
        {t("recruitment:postingsIntake.viewPostingDialog.unpublishedDescriptionAfter")}
      </p>
    </div>
  ) : (
    <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Link2 className="h-4 w-4 text-primary shrink-0" />
        <span className="text-xs font-bold text-foreground uppercase tracking-wider">
          {t("recruitment:postingsIntake.viewPostingDialog.publicLinkTitle")}
        </span>
      </div>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-background rounded-lg p-3 border border-border">
        <span className="text-xs font-mono text-primary break-all line-clamp-2">{postingUrl}</span>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={handleCopyLink}
            className="rounded-full text-xs gap-1.5 h-8 border-border"
          >
            {copiedLink ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copiedLink
              ? t("recruitment:postingsIntake.viewPostingDialog.copied")
              : t("recruitment:postingsIntake.viewPostingDialog.copy")}
          </Button>
          <a href={postingUrl} target="_blank" rel="noreferrer">
            <Button size="sm" className="rounded-full text-xs gap-1.5 h-8">
              <ExternalLink className="h-3.5 w-3.5" />
              {t("recruitment:postingsIntake.postingActions.openForm")}
            </Button>
          </a>
        </div>
      </div>
    </div>
  )
}

function JobPostingConnectorFields({
  sourceCode,
  fields,
}: {
  sourceCode: string
  fields: IRecruitmentFormField[]
}) {
  const { t } = useLocale()
  const [copiedCode, setCopiedCode] = useState(false)

  const handleCopyCode = () => {
    void navigator.clipboard.writeText(sourceCode)
    setCopiedCode(true)
    toast.success(t("recruitment:postingsIntake.viewPostingDialog.copiedCodeToast"))
    setTimeout(() => {
      setCopiedCode(false)
    }, 2000)
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-card p-3.5 border border-border space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground block">
            {t("recruitment:postingsIntake.viewPostingDialog.sourceCodeLabel")}
          </span>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-mono font-medium text-foreground truncate">
              <Hash className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{sourceCode}</span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopyCode}
              className="h-7 w-7 p-0 rounded-full shrink-0"
              title={t("recruitment:postingsIntake.viewPostingDialog.copySourceCodeTitle")}
            >
              {copiedCode ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </Button>
          </div>
        </div>

        <div className="rounded-xl bg-card p-3.5 border border-border space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground block">
            {t("recruitment:postingsIntake.viewPostingDialog.externalFormIdLabel")}
          </span>
          <p className="text-xs font-mono font-semibold text-foreground truncate">
            {sourceCode.replace(/^GFORM_/, "") || "—"}
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-card p-4 border border-border space-y-2.5">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary shrink-0" />
          <span className="text-xs font-bold text-foreground uppercase tracking-wider">
            {t("recruitment:postingsIntake.viewPostingDialog.fieldsTitle", {
              count: fields.length,
            })}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {fields.map((field) => (
            <div
              key={field.key}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-muted/30 text-xs font-medium text-foreground"
            >
              <span>{field.label}</span>
              {field.required && <span className="text-destructive font-bold">*</span>}
              <span className="text-[10px] text-muted-foreground bg-background px-1.5 py-0.5 rounded-full border border-border">
                {field.type === "PARAGRAPH"
                  ? t("recruitment:postingsIntake.fieldTypes.PARAGRAPH")
                  : t("recruitment:postingsIntake.fieldTypes.SHORT_TEXT_BADGE")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export interface IViewJobPostingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  posting: IJobPosting | null
}

export function ViewJobPostingDialog({ open, onOpenChange, posting }: IViewJobPostingDialogProps) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  const defaultPostingFields = useMemo<IRecruitmentFormField[]>(
    () => [
      {
        key: "full_name",
        label: t("recruitment:postingsIntake.defaultFields.fullName"),
        type: "SHORT_TEXT",
        required: true,
      },
      {
        key: "email",
        label: t("recruitment:postingsIntake.defaultFields.email"),
        type: "SHORT_TEXT",
        required: true,
      },
      {
        key: "phone",
        label: t("recruitment:postingsIntake.defaultFields.phone"),
        type: "SHORT_TEXT",
        required: false,
      },
      {
        key: "cv_url",
        label: t("recruitment:postingsIntake.defaultFields.cvUrl"),
        type: "SHORT_TEXT",
        required: false,
      },
    ],
    [t],
  )

  const fields = posting?.fields ?? defaultPostingFields

  return !posting ? null : (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl rounded-2xl border-border bg-background p-6">
        <JobPostingHeaderSection posting={posting} />

        <div className="grid gap-5 py-2">
          <JobPostingRequisitionCard requisition={posting.requisition} />

          <JobPostingPublicLinkBanner postingUrl={posting.postingUrl} />

          <JobPostingConnectorFields sourceCode={posting.sourceCode} fields={fields} />

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground pt-3 border-t border-border">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              <span>
                {t("recruitment:postingsIntake.viewPostingDialog.createdAt")}{" "}
                <strong>
                  {posting.createdAt
                    ? new Date(posting.createdAt).toLocaleDateString(dateLocale)
                    : "—"}
                </strong>
              </span>
            </div>
            {posting.publishedAt && (
              <div className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span>
                  {t("recruitment:postingsIntake.viewPostingDialog.publishedAt")}{" "}
                  <strong>{new Date(posting.publishedAt).toLocaleDateString(dateLocale)}</strong>
                </span>
              </div>
            )}
            {posting.lastSyncedAt && (
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary" />
                <span>
                  {t("recruitment:postingsIntake.viewPostingDialog.lastSyncedAt")}{" "}
                  <strong>{formatDateTime(posting.lastSyncedAt)}</strong>
                </span>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button
            variant="outline"
            className="rounded-full border-border text-foreground hover:bg-muted"
            onClick={() => {
              onOpenChange(false)
            }}
          >
            {t("common:actions.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
