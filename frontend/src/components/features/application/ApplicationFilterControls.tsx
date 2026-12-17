import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { useLocale } from "@/hooks/use-locale"

import { RotateCcw } from "lucide-react"

/** Props for the application type filter dropdown and reset button. */
export interface IApplicationFilterControlsProps {
  typeFilter: string
  onTypeFilterChange: (value: string) => void
  onReset: () => void
}

function getTypeDescriptionLabel(typeLabel: string, t: ReturnType<typeof useLocale>["t"]): string {
  switch (typeLabel) {
    case APPLICATION_TYPES.LEAVE.LABEL:
      return t("application:typeDescriptions.leave")
    case APPLICATION_TYPES.OVERTIME.LABEL:
      return t("application:typeDescriptions.overtime")
    case APPLICATION_TYPES.WORK_FROM_HOME.LABEL:
      return t("application:typeDescriptions.workFromHome")
    case APPLICATION_TYPES.SHIFT_SWAP.LABEL:
      return t("application:typeDescriptions.shiftSwap")
    case APPLICATION_TYPES.LATE_EARLY.LABEL:
      return t("application:typeDescriptions.lateEarly")
    case APPLICATION_TYPES.RESIGNATION.LABEL:
      return t("application:typeDescriptions.resignation")
    case APPLICATION_TYPES.FORGOT_CARD.LABEL:
      return t("application:typeDescriptions.forgotCard")
    case APPLICATION_TYPES.REGIME.LABEL:
      return t("application:typeDescriptions.regime")
    case APPLICATION_TYPES.RECRUITMENT.LABEL:
      return t("application:typeDescriptions.recruitment")
    default:
      return typeLabel
  }
}

/**
 * Presentational filter bar allowing users to filter applications by type or reset active filters.
 *
 * @param props - Current type filter value and change/reset callbacks.
 */
export function ApplicationFilterControls({
  typeFilter,
  onTypeFilterChange,
  onReset,
}: IApplicationFilterControlsProps) {
  const { t } = useLocale()

  return (
    <div className="flex items-center gap-3">
      <div className="min-w-[180px]">
        <Select value={typeFilter} onValueChange={onTypeFilterChange}>
          <SelectTrigger
            aria-label={t("application:list.filters.typeLabel")}
            className="bg-background border-border shadow-none"
          >
            <SelectValue placeholder={t("application:list.filters.typeLabel")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("application:list.filters.allTypes")}</SelectItem>
            {Object.values(APPLICATION_TYPES).map((type) => (
              <SelectItem key={type.LABEL} value={type.LABEL}>
                {getTypeDescriptionLabel(type.LABEL, t)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="button" variant="outline" onClick={onReset} className="gap-1.5">
        <RotateCcw className="size-4" />
        {t("common:actions.reset")}
      </Button>
    </div>
  )
}
