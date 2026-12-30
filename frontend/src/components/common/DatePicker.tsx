import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { type ControlSize, getControlSizeClass } from "@/config/ui-density.config"
import { useDatePicker } from "@/hooks/common/use-date-picker"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import { Calendar as CalendarIcon, X } from "lucide-react"

import { DatePickerCalendar } from "./DatePickerCalendar"

/** Props accepted by `DatePicker`. */
export interface IDatePickerProps {
  id?: string
  /** Controlled ISO date string (`YYYY-MM-DD`) or `null` when empty. */
  value?: string | null
  /** Callback invoked with the selected ISO date string or `null` when cleared. */
  onChange?: (date: string | null) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  triggerClassName?: string
  size?: ControlSize
  clearable?: boolean
  /** Inclusive lower ISO date bound (`YYYY-MM-DD`) disabling earlier calendar days. */
  minDate?: string
  /** Inclusive upper ISO date bound (`YYYY-MM-DD`) disabling later calendar days. */
  maxDate?: string
}

/**
 * Renders a Radix Popover single-date picker formatted as `DD/MM/YYYY` in the trigger.
 * UI only; month/year navigation and ISO serialization live in `useDatePicker`.
 *
 * @param props - Controlled date value, min/max bounds, sizing, and selection callback (`IDatePickerProps`).
 */
export function DatePicker({
  id,
  value,
  onChange,
  placeholder,
  disabled = false,
  className,
  triggerClassName,
  size = "default",
  clearable = true,
  minDate,
  maxDate,
}: IDatePickerProps) {
  const { t } = useLocale()
  const {
    open,
    setOpen,
    selectedDate,
    currentYear,
    currentMonth,
    displayLabel,
    prevMonth,
    nextMonth,
    prevYear,
    nextYear,
    handleSelectDay,
    handleClear,
    handleGoToday,
    handleReset,
  } = useDatePicker({ value, onChange, placeholder })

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
              !value && "text-muted-foreground",
              triggerClassName,
            )}
          >
            <CalendarIcon className="mr-2 size-4 shrink-0 text-muted-foreground" />
            <span className="flex-1 truncate">{displayLabel}</span>
            {clearable && value && !disabled && (
              <span
                role="button"
                tabIndex={0}
                onClick={handleClear}
                className="ml-1 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                title={t("actions.clear")}
              >
                <X className="size-3.5" />
              </span>
            )}
          </Button>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-auto p-0 border-0 bg-transparent shadow-none">
          <DatePickerCalendar
            currentYear={currentYear}
            currentMonth={currentMonth}
            selectedDate={selectedDate}
            minDate={minDate}
            maxDate={maxDate}
            value={value}
            onPrevMonth={prevMonth}
            onNextMonth={nextMonth}
            onPrevYear={prevYear}
            onNextYear={nextYear}
            onSelectDay={handleSelectDay}
            onClear={handleReset}
            onGoToday={handleGoToday}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
