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
import { translateUiLabel } from "@/i18n/translate-ui-label"

import { RotateCcw } from "lucide-react"

/** Props for the application type filter dropdown and reset button. */
export interface IApplicationFilterControlsProps {
  typeFilter: string
  onTypeFilterChange: (value: string) => void
  onReset: () => void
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
  const { t, locale } = useLocale()

  return (
    <div className="flex items-center gap-3">
      <div className="min-w-[180px]">
        <Select value={typeFilter} onValueChange={onTypeFilterChange}>
          <SelectTrigger
            aria-label={translateUiLabel("Loại đơn", locale)}
            className="bg-background border-border shadow-none"
          >
            <SelectValue placeholder={translateUiLabel("Loại đơn", locale)} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{translateUiLabel("Tất cả loại đơn", locale)}</SelectItem>
            {Object.values(APPLICATION_TYPES).map((type) => (
              <SelectItem key={type.LABEL} value={type.LABEL}>
                {translateUiLabel(type.DESCRIPTION, locale)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="button" variant="outline" onClick={onReset} className="gap-1.5">
        <RotateCcw className="size-4" />
        {t("actions.reset")}
      </Button>
    </div>
  )
}
