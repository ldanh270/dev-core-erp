import {
  type IDataTableColumn,
  StatusPill,
  TABLE_COL_WIDTH,
  getTableColWidthPx,
} from "@/components/common"
import { ConnectorStatus } from "@/components/features/recruitment/ConnectorStatus"
import { PostingActions } from "@/components/features/recruitment/PostingActions"
import { POSTING_STATUS } from "@/config/entities/recruitment.config"
import {
  getPostingChannelLabel,
  getPostingStatusLabel,
} from "@/hooks/recruitment/use-job-postings-management"
import { i18n } from "@/i18n"
import { type SupportedLocale } from "@/i18n/i18n.constants"
import type { IJobPosting } from "@/types/recruitment.types"
import { formatDate } from "@/utils/formatters"

/**
 * Factory function defining data table column schema for job postings.
 */
export function getJobPostingsColumns(
  onOpenWorkspace: (posting: IJobPosting) => void,
  locale?: SupportedLocale,
): IDataTableColumn<IJobPosting>[] {
  const lngOptions: { lng?: SupportedLocale } = locale ? { lng: locale } : {}

  return [
    {
      id: "requisition",
      header: i18n.t("recruitment:postingsIntake.postingsList.columns.requisition", lngOptions),
      width: getTableColWidthPx("TITLE"),
      minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
      sticky: true,
      cell: (posting) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold text-foreground text-sm">
            {posting.requisition?.title ??
              i18n.t(
                "recruitment:postingsIntake.postingsList.columns.unlinkedRequisition",
                lngOptions,
              )}
          </span>
          <span className="text-xs text-muted-foreground font-mono">
            {posting.requisition?.code ?? "—"}
          </span>
        </div>
      ),
    },
    {
      id: "channel",
      header: i18n.t("recruitment:postingsIntake.postingsList.columns.channel", lngOptions),
      width: getTableColWidthPx("TYPE"),
      minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
      cell: (posting) => (
        <span className="font-medium text-sm text-foreground">
          {getPostingChannelLabel(posting.channel, locale)}
        </span>
      ),
    },
    {
      id: "connector",
      header: i18n.t("recruitment:postingsIntake.postingsList.columns.connector", lngOptions),
      width: getTableColWidthPx("STATUS"),
      minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
      align: "center",
      cell: (posting) => <ConnectorStatus posting={posting} />,
    },
    {
      id: "status",
      header: i18n.t("recruitment:postingsIntake.postingsList.columns.status", lngOptions),
      width: getTableColWidthPx("STATUS"),
      minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
      align: "center",
      cell: (posting) => (
        <StatusPill
          label={getPostingStatusLabel(posting.status, locale)}
          variant={
            posting.status === POSTING_STATUS.OPEN
              ? "success"
              : posting.status === POSTING_STATUS.CLOSED
                ? "neutral"
                : "warning"
          }
        />
      ),
    },
    {
      id: "dates",
      header: i18n.t("recruitment:postingsIntake.postingsList.columns.publishedAt", lngOptions),
      width: getTableColWidthPx("DATE"),
      minWidth: `${TABLE_COL_WIDTH.DATE}px`,
      cell: (posting) => {
        if (!posting.publishedAt) return <span className="text-xs text-muted-foreground">—</span>
        return (
          <div className="text-xs flex flex-col gap-0.5">
            <span>{formatDate(posting.publishedAt)}</span>
          </div>
        )
      },
    },
    {
      id: "actions",
      header: "",
      width: getTableColWidthPx("TITLE"),
      minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
      align: "right",
      sticky: true,
      cell: (posting) => (
        <PostingActions
          posting={posting}
          onOpenWorkspace={() => {
            onOpenWorkspace(posting)
          }}
        />
      ),
    },
  ]
}
