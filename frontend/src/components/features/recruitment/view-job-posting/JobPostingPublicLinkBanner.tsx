import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { Check, Copy, ExternalLink, Link2 } from "lucide-react"

/** Props contract for `JobPostingPublicLinkBanner`. */
export interface IJobPostingPublicLinkBannerProps {
  postingUrl?: string | null
  copiedLink: boolean
  onCopyLink: () => void
}

/**
 * Renders either the unpublished guidance alert or the published public form URL
 * banner with copy-to-clipboard and external open actions.
 *
 * @param props - Optional published URL, copied feedback flag, and copy handler (`IJobPostingPublicLinkBannerProps`).
 */
export function JobPostingPublicLinkBanner({
  postingUrl,
  copiedLink,
  onCopyLink,
}: IJobPostingPublicLinkBannerProps) {
  const { t } = useLocale()

  if (!postingUrl) {
    return (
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
    )
  }

  return (
    <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Link2 className="size-4 text-primary shrink-0" />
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
            onClick={onCopyLink}
            className="rounded-full text-xs gap-1.5 h-8 border-border"
          >
            {copiedLink ? (
              <Check className="size-3.5 text-emerald-500" />
            ) : (
              <Copy className="size-3.5" />
            )}
            {copiedLink
              ? t("recruitment:postingsIntake.viewPostingDialog.copied")
              : t("recruitment:postingsIntake.viewPostingDialog.copy")}
          </Button>
          <a href={postingUrl} target="_blank" rel="noreferrer">
            <Button size="sm" className="rounded-full text-xs gap-1.5 h-8">
              <ExternalLink className="size-3.5" />
              {t("recruitment:postingsIntake.postingActions.openForm")}
            </Button>
          </a>
        </div>
      </div>
    </div>
  )
}
