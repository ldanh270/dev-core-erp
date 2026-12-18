import type { IDataTableColumn } from "@/components/common"
import { StatusPill } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { getTableColWidthPx } from "@/config/table-columns.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { getPostingChannelLabel } from "@/hooks/recruitment/use-job-postings-management"
import { i18n } from "@/i18n"
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n/i18n.constants"
import type { IOAuthAccount } from "@/lib/api/recruitment.api"
import { cn } from "@/lib/utils"

import { Link2, RefreshCw, Trash2 } from "lucide-react"

export interface IOAuthAccountsColumnsOptions {
  onOpenConnect: (channel?: string, accountId?: string) => void
  onDelete: (id: string, name?: string) => void
  locale?: SupportedLocale
}

/**
 * Factory function defining data table column schema for connected OAuth accounts.
 */
export function getOAuthAccountsColumns({
  onOpenConnect,
  onDelete,
  locale,
}: IOAuthAccountsColumnsOptions): IDataTableColumn<IOAuthAccount>[] {
  const lngOptions: { lng?: SupportedLocale } = locale ? { lng: locale } : {}
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  return [
    {
      id: "account",
      header: i18n.t("recruitment:postingsIntake.oauthAccounts.columns.account", lngOptions),
      minWidth: getTableColWidthPx("TITLE"),
      sticky: true,
      cell: (account) => (
        <div className="flex items-center gap-2.5">
          <Link2 className="h-4 w-4 text-primary shrink-0" />
          <div className="min-w-0">
            <div className={cn(TYPOGRAPHY.CELL_PRIMARY, "truncate")}>
              {account.name ||
                i18n.t(
                  "recruitment:postingsIntake.oauthAccounts.columns.defaultAccountName",
                  lngOptions,
                )}
            </div>
            <div className={cn(TYPOGRAPHY.CELL_CODE, "mt-0.5 truncate")}>
              {i18n.t("recruitment:postingsIntake.oauthAccounts.columns.idLabel", {
                ...lngOptions,
                id: account.id,
              })}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "channel",
      header: i18n.t("recruitment:postingsIntake.oauthAccounts.columns.channel", lngOptions),
      minWidth: getTableColWidthPx("TYPE"),
      cell: (account) => (
        <span
          className={cn(
            TYPOGRAPHY.STATUS_PILL,
            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted text-foreground border border-border",
          )}
        >
          {getPostingChannelLabel(account.channel, locale)}
        </span>
      ),
    },
    {
      id: "status",
      header: i18n.t("recruitment:postingsIntake.oauthAccounts.columns.status", lngOptions),
      minWidth: getTableColWidthPx("STATUS"),
      cell: (account) => {
        const isConnected = account.hasRefreshToken
        return (
          <StatusPill
            label={
              isConnected
                ? i18n.t("recruitment:postingsIntake.oauthAccounts.status.connected", lngOptions)
                : i18n.t("recruitment:postingsIntake.oauthAccounts.status.unverified", lngOptions)
            }
            variant={isConnected ? "success" : "warning"}
          />
        )
      },
    },
    {
      id: "createdAt",
      header: i18n.t("recruitment:postingsIntake.oauthAccounts.columns.createdAt", lngOptions),
      minWidth: getTableColWidthPx("DATE"),
      hideBelow: "md",
      cell: (account) => (
        <span className={TYPOGRAPHY.CELL_DATE}>
          {new Date(account.createdAt).toLocaleDateString(dateLocale, {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      width: getTableColWidthPx("ACTIONS"),
      align: "right",
      cell: (account) => {
        const isConnected = account.hasRefreshToken
        return (
          <div
            className="flex items-center justify-end gap-1.5"
            onClick={(e) => {
              e.stopPropagation()
            }}
          >
            {!isConnected && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onOpenConnect(account.channel, account.id)
                    }}
                    className="h-8 px-2.5 text-xs rounded-full gap-1 border-primary/30 text-primary hover:bg-primary/5"
                  >
                    <RefreshCw className="h-3 w-3" />
                    {i18n.t(
                      "recruitment:postingsIntake.oauthAccounts.actions.reauthenticate",
                      lngOptions,
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {i18n.t(
                    "recruitment:postingsIntake.oauthAccounts.actions.reauthenticateTooltip",
                    lngOptions,
                  )}
                </TooltipContent>
              </Tooltip>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    onDelete(account.id, account.name)
                  }}
                  className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {i18n.t(
                  "recruitment:postingsIntake.oauthAccounts.actions.unlinkTooltip",
                  lngOptions,
                )}
              </TooltipContent>
            </Tooltip>
          </div>
        )
      },
    },
  ]
}
