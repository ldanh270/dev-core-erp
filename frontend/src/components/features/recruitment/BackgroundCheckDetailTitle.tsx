import { StatusPill } from "@/components/common/StatusPill"
import { Badge } from "@/components/ui/badge"
import {
  BGC_GROUP_LABELS,
  getBgcStatusLabel,
  getBgcStatusVariant,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IBackgroundCheck } from "@/types/recruitment.types"

import { ShieldCheck } from "lucide-react"

/** Props contract for `BackgroundCheckDetailTitle`. */
export interface IBackgroundCheckDetailTitleProps {
  backgroundCheck: IBackgroundCheck
}

/** Renders the standardized header title block for a background-check detail drawer. */
export function BackgroundCheckDetailTitle({ backgroundCheck }: IBackgroundCheckDetailTitleProps) {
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
        <ShieldCheck className="size-5  text-primary shrink-0" />
        <span>{t("recruitment:candidatesKanban.backgroundChecks.detail.title")}</span>
      </div>
    </div>
  )
}
