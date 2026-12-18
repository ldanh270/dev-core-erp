import { AppDrawer } from "@/components/common/AppDrawer"
import { StatusPill } from "@/components/common/StatusPill"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  BGC_GROUP_LABELS,
  getBgcStatusLabel,
  getBgcStatusVariant,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IBackgroundCheck } from "@/types/recruitment.types"

import { ShieldCheck, UserCheck } from "lucide-react"

interface IViewBackgroundCheckDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  backgroundCheck: IBackgroundCheck | null
}

/** Renders the standardized header title block for a background-check detail drawer. */
export function BackgroundCheckDetailTitle({
  backgroundCheck,
}: {
  backgroundCheck: IBackgroundCheck
}) {
  const { t } = useLocale()
  const groupLabel =
    (Reflect.get(BGC_GROUP_LABELS, backgroundCheck.group) as string | undefined) ||
    t("recruitment:candidatesKanban.backgroundChecks.detail.groupFallback", {
      group: backgroundCheck.group,
    })

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="rounded-control border-primary text-primary">
          {groupLabel}
        </Badge>
        <StatusPill
          label={getBgcStatusLabel(backgroundCheck.status)}
          variant={getBgcStatusVariant(backgroundCheck.status)}
        />
      </div>
      <div className="text-lg font-bold text-foreground flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
        <span>{t("recruitment:candidatesKanban.backgroundChecks.detail.title")}</span>
      </div>
    </div>
  )
}

/** Pure body content for the background-check detail drawer (reusable inside `DataTablePage.detailDrawer`). */
export function BackgroundCheckDetailContent({
  backgroundCheck,
}: {
  backgroundCheck: IBackgroundCheck
}) {
  const { t, locale } = useLocale()
  const intlLocale = locale === "en" ? "en-US" : "vi-VN"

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
            <UserCheck className="h-3.5 w-3.5 text-muted-foreground" />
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
            {backgroundCheck.createdAt
              ? new Date(backgroundCheck.createdAt).toLocaleDateString(intlLocale)
              : "—"}
          </span>
        </div>
        <div>
          <span>{t("recruitment:candidatesKanban.backgroundChecks.detail.completedDate")}</span>
          <span className="font-medium text-foreground">
            {backgroundCheck.completedAt
              ? new Date(backgroundCheck.completedAt).toLocaleDateString(intlLocale)
              : t("recruitment:candidatesKanban.backgroundChecks.detail.notCompleted")}
          </span>
        </div>
      </div>
    </div>
  )
}

/** Standalone drawer wrapper for non-table views. */
export function ViewBackgroundCheckDialog({
  open,
  onOpenChange,
  backgroundCheck,
}: IViewBackgroundCheckDialogProps) {
  const { t } = useLocale()

  return !backgroundCheck ? null : (
    <AppDrawer
      isOpen={open}
      onClose={() => {
        onOpenChange(false)
      }}
      title={<BackgroundCheckDetailTitle backgroundCheck={backgroundCheck} />}
      widthClassName="w-full sm:max-w-lg"
      contentClassName="p-modal-body"
      footerActions={
        <Button
          variant="outline"
          onClick={() => {
            onOpenChange(false)
          }}
        >
          {t("recruitment:candidatesKanban.backgroundChecks.detail.close")}
        </Button>
      }
    >
      <BackgroundCheckDetailContent backgroundCheck={backgroundCheck} />
    </AppDrawer>
  )
}
