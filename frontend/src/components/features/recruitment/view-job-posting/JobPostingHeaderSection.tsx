import { StatusPill } from "@/components/common/StatusPill"
import { Badge } from "@/components/ui/badge"
import { DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  POSTING_CHANNEL,
  POSTING_CONNECTOR_STATUS,
  POSTING_STATUS,
} from "@/config/entities/recruitment.config"
import {
  getPostingChannelLabel,
  getPostingStatusLabel,
} from "@/hooks/recruitment/use-job-postings-management"
import { useLocale } from "@/hooks/use-locale"
import type { IJobPosting } from "@/types/recruitment.types"

import { Briefcase, Globe } from "lucide-react"

/** Props contract for `JobPostingHeaderSection`. */
export interface IJobPostingHeaderSectionProps {
  posting: IJobPosting
}

/**
 * Renders the channel badge, lifecycle status pill, optional Google Form connector
 * health badge, and dialog title for `ViewJobPostingDialog`.
 *
 * @param props - Job posting metadata to summarize (`IJobPostingHeaderSectionProps`).
 */
export function JobPostingHeaderSection({ posting }: IJobPostingHeaderSectionProps) {
  const { t, locale } = useLocale()
  const isGoogleForm = posting.channel === POSTING_CHANNEL.GOOGLE_FORM

  return (
    <DialogHeader className="space-y-3 pb-2 border-b border-border">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="rounded-full px-3 py-1 bg-primary/10 text-primary border-primary/20 text-xs font-semibold"
          >
            <Globe className="size-3.5 mr-1.5 shrink-0" />
            {getPostingChannelLabel(posting.channel, locale)}
          </Badge>
          <StatusPill
            label={getPostingStatusLabel(posting.status, locale)}
            variant={
              posting.status === POSTING_STATUS.OPEN
                ? "success"
                : posting.status === POSTING_STATUS.CLOSED
                  ? "danger"
                  : "neutral"
            }
          />
        </div>
        {isGoogleForm && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{t("recruitment:postingsIntake.viewPostingDialog.connectorLabel")}</span>
            {posting.connectorStatus === POSTING_CONNECTOR_STATUS.READY ? (
              <StatusPill
                label={t("recruitment:postingsIntake.connectorStatuses.READY")}
                variant="success"
              />
            ) : posting.connectorStatus === POSTING_CONNECTOR_STATUS.ERROR ? (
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
        <Briefcase className="size-5 text-primary shrink-0" />
        {t("recruitment:postingsIntake.viewPostingDialog.title")}
      </DialogTitle>
    </DialogHeader>
  )
}
