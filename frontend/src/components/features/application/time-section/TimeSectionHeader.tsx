import { Button } from "@/components/ui/button"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { useLocale } from "@/hooks/use-locale"

import { Trash2 } from "lucide-react"

/** Props accepted by `TimeSectionHeader`. */
export interface ITimeSectionHeaderProps {
  type: string
  formIndex?: number
  onRemove?: () => void
}

function getSectionTitle(type: string, t: ReturnType<typeof useLocale>["t"]): string {
  switch (type) {
    case APPLICATION_TYPES.LEAVE.LABEL:
      return t("application:sectionTitles.leave")
    case APPLICATION_TYPES.OVERTIME.LABEL:
      return t("application:sectionTitles.overtime")
    case APPLICATION_TYPES.LATE_EARLY.LABEL:
      return t("application:sectionTitles.lateEarly")
    case APPLICATION_TYPES.SHIFT_SWAP.LABEL:
      return t("application:sectionTitles.shiftSwap")
    case APPLICATION_TYPES.WORK_FROM_HOME.LABEL:
      return t("application:sectionTitles.workFromHome")
    default:
      return t("application:sectionTitles.default")
  }
}

/** Header bar for an individual application time-section card with optional remove trigger. */
export function TimeSectionHeader({ type, formIndex, onRemove }: ITimeSectionHeaderProps) {
  const { t } = useLocale()
  const title = getSectionTitle(type, t)

  return (
    <div className="flex items-center gap-3 rounded-t-xl border-b border-border bg-muted/50 px-5 py-4">
      {formIndex !== undefined && (
        <div className="flex size-6  shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {formIndex + 1}
        </div>
      )}
      <h3 className="flex-1 text-sm font-semibold text-foreground">{title}</h3>
      {onRemove && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="gap-1.5 rounded-md text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 size={15} /> {t("common:actions.delete")}
        </Button>
      )}
    </div>
  )
}
