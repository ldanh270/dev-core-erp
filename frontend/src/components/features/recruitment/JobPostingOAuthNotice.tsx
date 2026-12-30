import { Button } from "@/components/ui/button"
import { POSTING_CHANNEL } from "@/config/entities/recruitment.config"
import { ROUTES } from "@/config/routes.config"
import { useLocale } from "@/hooks/use-locale"
import type { IOAuthAccount } from "@/lib/api/recruitment.api"

import { ExternalLink, FileSpreadsheet, ShieldAlert } from "lucide-react"
import { Link } from "react-router-dom"

/** Props for the OAuth connection warning and Google Forms integration notice. */
export interface IJobPostingOAuthNoticeProps {
  isLoadingOAuthAccounts: boolean
  channel: string
  filteredOAuthAccounts: IOAuthAccount[]
  onOpenChange: (open: boolean) => void
}

/**
 * Presentational banner alerting users when a channel requires an OAuth account connection.
 *
 * @param props - Loading flag, selected channel, matching OAuth accounts, and dialog close callback.
 */
export function JobPostingOAuthNotice({
  isLoadingOAuthAccounts,
  channel,
  filteredOAuthAccounts,
  onOpenChange,
}: IJobPostingOAuthNoticeProps) {
  const { t } = useLocale()

  return (
    <>
      {!isLoadingOAuthAccounts &&
        channel === POSTING_CHANNEL.GOOGLE_FORM &&
        filteredOAuthAccounts.length === 0 && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 size-5  text-amber-600 dark:text-amber-500 shrink-0" />
              <div>
                <p className="font-semibold text-amber-800 dark:text-amber-300">
                  {t("recruitment:postingsIntake.oauthNotice.warningTitle")}
                </p>
                <p className="text-xs text-amber-700/80 dark:text-amber-400/80 mt-0.5">
                  {t("recruitment:postingsIntake.oauthNotice.warningDescription")}
                </p>
              </div>
            </div>
            <Link to={ROUTES.RECRUITMENT.OAUTH_ACCOUNTS} onClick={() => onOpenChange(false)}>
              <Button
                size="sm"
                variant="outline"
                className="rounded-full border-amber-500/40 text-amber-800 dark:text-amber-200 hover:bg-amber-500/20 text-xs shrink-0 gap-1.5"
              >
                <ExternalLink className="size-3.5 " />
                {t("recruitment:postingsIntake.oauthNotice.connectNow")}
              </Button>
            </Link>
          </div>
        )}

      <div className="flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
        <FileSpreadsheet className="mt-0.5 size-4  shrink-0 text-primary" />
        <div>
          <p className="font-medium text-foreground">
            {t("recruitment:postingsIntake.oauthNotice.infoTitle")}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("recruitment:postingsIntake.oauthNotice.infoDescriptionBefore")}{" "}
            <strong>{t("recruitment:postingsIntake.postingActions.publish")}</strong>{" "}
            {t("recruitment:postingsIntake.oauthNotice.infoDescriptionAfter")}
          </p>
        </div>
      </div>
    </>
  )
}
