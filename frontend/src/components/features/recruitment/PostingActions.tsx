import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  POSTING_CHANNEL,
  POSTING_CONNECTOR_STATUS,
  POSTING_STATUS,
} from "@/config/entities/recruitment.config"
import {
  usePublishJobPosting,
  useSyncJobPosting,
} from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import type { IJobPosting } from "@/types/recruitment.types"

import { ExternalLink, Eye, FileSpreadsheet, RefreshCw } from "lucide-react"

/** Props accepted by `PostingActions`. */
export interface IPostingActionsProps {
  posting: IJobPosting
  onOpenWorkspace: () => void
}

/** Action buttons in job-posting table rows for publishing, syncing, and opening workspaces. */
export function PostingActions({ posting, onOpenWorkspace }: IPostingActionsProps) {
  const { t } = useLocale()
  const publish = usePublishJobPosting()
  const sync = useSyncJobPosting()
  const { hasPermission } = usePermission()
  const isGoogleForm = posting.channel === POSTING_CHANNEL.GOOGLE_FORM

  const canPublish =
    hasPermission("recruitment.posting.manage") &&
    isGoogleForm &&
    posting.status === POSTING_STATUS.DRAFT &&
    !posting.postingUrl
  const canSync =
    hasPermission("recruitment.intake.manage") &&
    isGoogleForm &&
    posting.connectorStatus === POSTING_CONNECTOR_STATUS.READY &&
    posting.status === POSTING_STATUS.OPEN

  return (
    <div
      className="flex items-center justify-end gap-1.5"
      onClick={(e) => {
        e.stopPropagation()
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="sm"
            variant="ghost"
            aria-label={t("recruitment:postingsIntake.postingActions.openWorkspaceAria", {
              target: posting.requisition?.title ?? posting.sourceCode,
            })}
            onClick={onOpenWorkspace}
            className="size-8  rounded-full p-0 hover:bg-muted"
          >
            <Eye className="size-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {t("recruitment:postingsIntake.postingActions.viewDetailsTooltip")}
        </TooltipContent>
      </Tooltip>
      {posting.postingUrl && (
        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={posting.postingUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1 rounded-full border border-border px-3 text-xs font-medium text-primary hover:bg-muted"
            >
              <ExternalLink className="size-3.5" />
              {t("recruitment:postingsIntake.postingActions.openForm")}
            </a>
          </TooltipTrigger>
          <TooltipContent>
            {t("recruitment:postingsIntake.postingActions.openFormTooltip")}
          </TooltipContent>
        </Tooltip>
      )}
      {canPublish && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            publish.mutate({ id: posting.id, mode: "connector" })
          }}
          isLoading={publish.isPending}
          className="h-8 gap-1.5 rounded-full text-xs"
        >
          <FileSpreadsheet className="size-3.5" />
          {t("recruitment:postingsIntake.postingActions.publish")}
        </Button>
      )}
      {canSync && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                sync.mutate(posting.id)
              }}
              isLoading={sync.isPending}
              className="size-8  rounded-full p-0"
            >
              <RefreshCw className="size-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {t("recruitment:postingsIntake.postingActions.syncTooltip")}
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}
