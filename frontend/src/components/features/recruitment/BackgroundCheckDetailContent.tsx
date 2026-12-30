import { useLocale } from "@/hooks/use-locale"
import type { IBackgroundCheck } from "@/types/recruitment.types"
import { formatDate } from "@/utils/formatters"

import { UserCheck } from "lucide-react"

/** Props contract for `BackgroundCheckDetailContent`. */
export interface IBackgroundCheckDetailContentProps {
  backgroundCheck: IBackgroundCheck
}

/** Pure body content for the background-check detail drawer (reusable inside `DataTablePage.detailDrawer`). */
export function BackgroundCheckDetailContent({
  backgroundCheck,
}: IBackgroundCheckDetailContentProps) {
  const { t } = useLocale()

  return (
    <div className="grid gap-4 text-sm">
      <div className="rounded-lg bg-muted/30 p-4 border border-border space-y-3">
        <div>
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:candidatesKanban.backgroundChecks.detail.candidate")}
          </span>
          <span className="text-sm font-semibold text-foreground">
            {backgroundCheck.candidateName}
          </span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:candidatesKanban.backgroundChecks.detail.position")}
          </span>
          <span className="text-sm font-medium text-foreground">
            {backgroundCheck.positionTitle}
          </span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:candidatesKanban.backgroundChecks.detail.verifier")}
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <UserCheck className="size-3.5  text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">
              {backgroundCheck.verifiedByName ||
                t("recruitment:candidatesKanban.backgroundChecks.detail.unassigned")}
            </span>
          </div>
        </div>
      </div>

      {backgroundCheck.remarks && (
        <div className="space-y-1.5">
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:candidatesKanban.backgroundChecks.detail.remarks")}
          </span>
          <div className="rounded-lg bg-muted/20 p-3 border border-border text-xs text-foreground whitespace-pre-wrap">
            {backgroundCheck.remarks}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground pt-2 border-t border-border">
        <div>
          <span>{t("recruitment:candidatesKanban.backgroundChecks.detail.startDate")}</span>
          <span className="font-medium text-foreground">
            {backgroundCheck.createdAt ? formatDate(backgroundCheck.createdAt) : "—"}
          </span>
        </div>
        <div>
          <span>{t("recruitment:candidatesKanban.backgroundChecks.detail.completedDate")}</span>
          <span className="font-medium text-foreground">
            {backgroundCheck.completedAt
              ? formatDate(backgroundCheck.completedAt)
              : t("recruitment:candidatesKanban.backgroundChecks.detail.notCompleted")}
          </span>
        </div>
      </div>
    </div>
  )
}
