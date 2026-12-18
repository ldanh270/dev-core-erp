import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { POSTING_CHANNELS } from "@/config/entities/recruitment.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { getPostingChannelLabel } from "@/hooks/recruitment/use-job-postings-management"
import { useLocale } from "@/hooks/use-locale"

import { Link2, RefreshCw } from "lucide-react"

/**
 * Props for ConnectOAuthModal component.
 */
export interface IConnectOAuthModalProps {
  /** Controls modal visibility */
  open: boolean
  /** Callback fired when dialog open state changes */
  onOpenChange: (open: boolean) => void
  /** The selected recruitment channel key */
  selectedChannel: string
  /** Callback when user changes the target channel */
  onChannelChange: (channel: string) => void
  /** User-defined account alias / label */
  accountName: string
  /** Callback when user edits account name */
  onAccountNameChange: (name: string) => void
  /** Indicates whether the OAuth redirect initiation is pending */
  isConnecting: boolean
  /** Triggers OAuth initiation process */
  onStartOAuth: () => Promise<void>
}

/**
 * Presenter dialog modal for initiating OAuth2 channel connection.
 * Allows user to pick a channel provider and assign a distinguishing identifier before OAuth redirect.
 */
export function ConnectOAuthModal({
  open,
  onOpenChange,
  selectedChannel,
  onChannelChange,
  accountName,
  onAccountNameChange,
  isConnecting,
  onStartOAuth,
}: IConnectOAuthModalProps) {
  const { t, locale } = useLocale()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-xl">
        <DialogHeader>
          <DialogTitle className={TYPOGRAPHY.MODAL_TITLE}>
            {t("recruitment:postingsIntake.oauthAccounts.modal.title")}
          </DialogTitle>
          <DialogDescription className={TYPOGRAPHY.MODAL_DESCRIPTION}>
            {t("recruitment:postingsIntake.oauthAccounts.modal.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label className={TYPOGRAPHY.FORM_LABEL}>
              {t("recruitment:postingsIntake.oauthAccounts.modal.channelLabel")}
            </Label>
            <Select value={selectedChannel} onValueChange={onChannelChange}>
              <SelectTrigger className="w-full h-10 text-xs rounded-full">
                <SelectValue
                  placeholder={t(
                    "recruitment:postingsIntake.oauthAccounts.modal.channelPlaceholder",
                  )}
                />
              </SelectTrigger>
              <SelectContent>
                {POSTING_CHANNELS.map((ch) => (
                  <SelectItem key={ch.value} value={ch.value}>
                    {getPostingChannelLabel(ch.value, locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className={TYPOGRAPHY.FORM_LABEL}>
              {t("recruitment:postingsIntake.oauthAccounts.modal.accountNameLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              placeholder={t(
                "recruitment:postingsIntake.oauthAccounts.modal.accountNamePlaceholder",
              )}
              value={accountName}
              onChange={(e) => {
                onAccountNameChange(e.target.value)
              }}
              className="h-10 text-xs rounded-full"
            />
            <p className={TYPOGRAPHY.FORM_HELPER}>
              {t("recruitment:postingsIntake.oauthAccounts.modal.accountNameHelper")}
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false)
            }}
            disabled={isConnecting}
            className="rounded-full h-9 text-xs"
          >
            {t("recruitment:postingsIntake.oauthAccounts.modal.cancel")}
          </Button>
          <Button
            onClick={onStartOAuth}
            disabled={isConnecting}
            className="rounded-full h-9 text-xs gap-1.5 font-semibold"
          >
            {isConnecting ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                {t("recruitment:postingsIntake.oauthAccounts.modal.connecting")}
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                {t("recruitment:postingsIntake.oauthAccounts.modal.continue")}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
