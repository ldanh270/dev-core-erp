import { JobPostingConnectorFields } from "@/components/features/recruitment/view-job-posting/JobPostingConnectorFields"
import { JobPostingHeaderSection } from "@/components/features/recruitment/view-job-posting/JobPostingHeaderSection"
import { JobPostingPublicLinkBanner } from "@/components/features/recruitment/view-job-posting/JobPostingPublicLinkBanner"
import { JobPostingRequisitionCard } from "@/components/features/recruitment/view-job-posting/JobPostingRequisitionCard"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog"
import { useViewJobPostingDialog } from "@/hooks/recruitment/use-view-job-posting-dialog"
import type { IJobPosting } from "@/types/recruitment.types"
import { formatDateTime } from "@/utils/formatters"

import { Calendar, Check, Clock } from "lucide-react"

/** Props contract for `ViewJobPostingDialog`. */
export interface IViewJobPostingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  posting: IJobPosting | null
}

/**
 * Renders the read-only inspection modal for a job posting, composing header
 * badges, requisition summary, public link banner, connector schema, and timestamps.
 * Fallback schema and clipboard state live in `useViewJobPostingDialog`.
 *
 * @param props - Visibility state, close handler, and selected posting (`IViewJobPostingDialogProps`).
 */
export function ViewJobPostingDialog({ open, onOpenChange, posting }: IViewJobPostingDialogProps) {
  const { t, dateLocale, fields, copiedLink, copiedCode, handleCopyLink, handleCopyCode } =
    useViewJobPostingDialog(posting)

  if (!posting) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl rounded-2xl border-border bg-background p-6">
        <JobPostingHeaderSection posting={posting} />

        <div className="grid gap-5 py-2">
          <JobPostingRequisitionCard requisition={posting.requisition} />

          <JobPostingPublicLinkBanner
            postingUrl={posting.postingUrl}
            copiedLink={copiedLink}
            onCopyLink={handleCopyLink}
          />

          <JobPostingConnectorFields
            sourceCode={posting.sourceCode}
            fields={fields}
            copiedCode={copiedCode}
            onCopyCode={handleCopyCode}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground pt-3 border-t border-border">
            <div className="flex items-center gap-1.5">
              <Calendar className="size-3.5 text-muted-foreground" />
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
                <Check className="size-3.5 text-emerald-500" />
                <span>
                  {t("recruitment:postingsIntake.viewPostingDialog.publishedAt")}{" "}
                  <strong>{new Date(posting.publishedAt).toLocaleDateString(dateLocale)}</strong>
                </span>
              </div>
            )}
            {posting.lastSyncedAt && (
              <div className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-primary" />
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
