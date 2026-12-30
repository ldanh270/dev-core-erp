import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { type ControlSize, getControlSizeClass } from "@/config/ui-density.config"
import { useDateRangePicker } from "@/hooks/common/use-date-range-picker"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import { Calendar as CalendarIcon, X } from "lucide-react"

import { DatePicker } from "./DatePicker"

/** Props accepted by `DateRangePicker`. */
export interface IDateRangePickerProps {
  id?: string
  /** Committed start date in ISO `YYYY-MM-DD` format. */
  startDate?: string | null
  /** Committed end date in ISO `YYYY-MM-DD` format. */
  endDate?: string | null
  /** Callback invoked when the user applies or clears the interval. */
  onChange?: (range: { startDate: string | null; endDate: string | null }) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  triggerClassName?: string
  size?: ControlSize
  clearable?: boolean
}

/**
 * Renders a two-boundary date range popover selector for filter toolbars and reporting intervals.
 * UI only; draft range synchronization and formatting live in `useDateRangePicker`.
 *
 * @param props - Committed interval boundaries, sizing, and apply/clear callback (`IDateRangePickerProps`).
 */
export function DateRangePicker({
  id,
  startDate,
  endDate,
  onChange,
  placeholder,
  disabled = false,
  className,
  triggerClassName,
  size = "default",
  clearable = true,
}: IDateRangePickerProps) {
  const { t } = useLocale()
  const {
    open,
    setOpen,
    tempStart,
    setTempStart,
    tempEnd,
    setTempEnd,
    displayText,
    handleApply,
    handleClear,
    handleCancel,
  } = useDateRangePicker({ startDate, endDate, onChange, placeholder })

  return (
    <div className={cn("relative inline-block w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              "w-full justify-start text-left font-normal border-border bg-background hover:bg-muted/40 transition-colors shadow-xs",
              getControlSizeClass(size),
              !startDate && !endDate && "text-muted-foreground",
              triggerClassName,
            )}
          >
            <CalendarIcon className="mr-2 size-4 shrink-0 text-muted-foreground" />
            <span className="flex-1 truncate">{displayText}</span>
            {clearable && (startDate || endDate) && !disabled && (
              <span
                role="button"
                tabIndex={0}
                onClick={handleClear}
                className="ml-1 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                title={t("datePicker.clearRange")}
              >
                <X className="size-3.5" />
              </span>
            )}
          </Button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className="w-75 p-4 rounded-2xl bg-card border border-border shadow-lg space-y-4"
        >
          <div className="space-y-1">
            <h4 className="text-xs font-semibold text-foreground">{t("datePicker.rangeTitle")}</h4>
            <p className="text-[11px] text-muted-foreground">{t("datePicker.rangeDescription")}</p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-foreground">
                {t("datePicker.startDateLabel")}
              </label>
              <DatePicker
                value={tempStart}
                onChange={setTempStart}
                size="sm"
                placeholder={t("datePicker.startDatePlaceholder")}
                maxDate={tempEnd || undefined}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-foreground">
                {t("datePicker.endDateLabel")}
              </label>
              <DatePicker
                value={tempEnd}
                onChange={setTempEnd}
                size="sm"
                placeholder={t("datePicker.endDatePlaceholder")}
                minDate={tempStart || undefined}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <button
              type="button"
              onClick={() => {
                handleClear()
              }}
              className="text-xs text-muted-foreground hover:text-destructive cursor-pointer"
            >
              {t("actions.reset")}
            </button>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleCancel}
                className="rounded-full"
              >
                {t("actions.cancel")}
              </Button>
              <Button
                type="button"
                variant="default"
                size="xs"
                onClick={handleApply}
                className="rounded-full"
              >
                {t("actions.apply")}
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
