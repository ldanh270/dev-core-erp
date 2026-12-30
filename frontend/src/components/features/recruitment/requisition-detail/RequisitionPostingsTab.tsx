import { PageCard } from "@/components/common"
import { StatusPill } from "@/components/common/StatusPill"
import { Button } from "@/components/ui/button"
import {
  POSTING_CHANNEL,
  POSTING_CONNECTOR_STATUS,
  POSTING_STATUS,
  RECRUITMENT_SOURCE,
  getPostingStatusLabel,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IJobPosting } from "@/types/recruitment.types"

import { ExternalLink, FileSpreadsheet, RefreshCw } from "lucide-react"

interface IRequisitionPostingsTabProps {
  postings: IJobPosting[]
  onPublish: (id: string) => void
  publishing: boolean
  canPublish: boolean
  onSync: (id: string) => void
  syncing: boolean
  canSync: boolean
  onOpen: (id: string) => void
}

/**
 * Pure UI presentational tab displaying postings created under a requisition,
 * with channel indicators, publish/archive actions, and external sync buttons.
 */
export function RequisitionPostingsTab({
  postings,
  onPublish,
  publishing,
  canPublish,
  onSync,
  syncing,
  canSync,
  onOpen,
}: IRequisitionPostingsTabProps) {
  const { t } = useLocale()

  return (
    <PageCard padding="sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-foreground">
            {t("recruitment:coreDashboard.requisitionDetail.postings.title")}
          </h2>
          <p className="text-xs text-muted-foreground">
            {t("recruitment:coreDashboard.requisitionDetail.postings.description")}
          </p>
        </div>
        <span className="text-xs text-muted-foreground">
          {t("recruitment:coreDashboard.requisitionDetail.postings.count", {
            count: postings.length,
          })}
        </span>
      </div>
      <div className="space-y-3">
        {postings.map((posting) => {
          const statusLabel = getPostingStatusLabel(posting.status)
          const statusVariant = posting.status === POSTING_STATUS.OPEN ? "success" : "neutral"

          return (
            <div
              key={posting.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 p-4"
            >
              <div>
                <p className="font-semibold text-foreground">
                  {posting.source === RECRUITMENT_SOURCE.GOOGLE_FORM
                    ? "Google Form"
                    : posting.source}
                </p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">{posting.sourceCode}</p>
                <StatusPill label={statusLabel} variant={statusVariant} />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => {
                    onOpen(posting.id)
                  }}
                >
                  <ExternalLink className="mr-2 size-4" />
                  {t("recruitment:coreDashboard.requisitionDetail.postings.details")}
                </Button>
                {posting.status === POSTING_STATUS.DRAFT &&
                  posting.channel === POSTING_CHANNEL.GOOGLE_FORM &&
                  canPublish && (
                    <Button
                      variant="outline"
                      className="rounded-full"
                      onClick={() => {
                        onPublish(posting.id)
                      }}
                      disabled={publishing}
                    >
                      <FileSpreadsheet className="mr-2 size-4" />
                      {publishing
                        ? t("recruitment:coreDashboard.requisitionDetail.postings.publishing")
                        : t("recruitment:coreDashboard.requisitionDetail.postings.publishForm")}
                    </Button>
                  )}
                {posting.postingUrl && (
                  <Button variant="outline" className="rounded-full" asChild>
                    <a href={posting.postingUrl} target="_blank" rel="noreferrer">
                      {t("recruitment:coreDashboard.requisitionDetail.postings.openForm")}
                    </a>
                  </Button>
                )}
                {posting.status === POSTING_STATUS.OPEN &&
                  posting.connectorStatus === POSTING_CONNECTOR_STATUS.READY &&
                  canSync && (
                    <Button
                      className="rounded-full"
                      onClick={() => {
                        onSync(posting.id)
                      }}
                      disabled={syncing}
                    >
                      <RefreshCw className={`mr-2 size-4 ${syncing ? "animate-spin" : ""}`} />
                      {t("recruitment:coreDashboard.requisitionDetail.postings.sync")}
                    </Button>
                  )}
              </div>
            </div>
          )
        })}
        {postings.length === 0 && (
          <p className="p-10 text-center text-sm text-muted-foreground">
            {t("recruitment:coreDashboard.requisitionDetail.postings.empty")}
          </p>
        )}
      </div>
    </PageCard>
  )
}
