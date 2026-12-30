import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { type ControlSize, getControlSizeClass } from "@/config/ui-density.config"
import {
  TIME_PICKER_HOURS,
  TIME_PICKER_MINUTES,
  useTimePicker,
} from "@/hooks/common/use-time-picker"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import type { RefObject } from "react"

import { Clock, X } from "lucide-react"

/** Props accepted by `TimePicker`. */
export interface ITimePickerProps {
  id?: string
  /** Controlled 24-hour time string (`HH:mm`), or `null` when empty. */
  value?: string | null
  /** Callback invoked with the next `HH:mm` value or `""` when cleared. */
  onChange?: (time: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  size?: ControlSize
  clearable?: boolean
}

/** Props for a single scrollable hour or minute list column inside `TimePicker`. */
interface ITimePickerColumnProps {
  label: string
  options: readonly string[]
  selectedValue: string
  containerRef: RefObject<HTMLDivElement | null>
  selectedItemRef: RefObject<HTMLButtonElement | null>
  onSelect: (value: string) => void
}

/**
 * Renders one scrollable time unit column (hours or minutes) inside the `TimePicker` popover.
 *
 * @param props - Column header, option list, active value, refs, and selection handler.
 */
function TimePickerColumn({
  label,
  options,
  selectedValue,
  containerRef,
  selectedItemRef,
  onSelect,
}: ITimePickerColumnProps) {
  return (
    <div className="space-y-1">
      <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-center pb-1 border-b border-border/40">
        {label}
      </span>
      <div
        ref={containerRef}
        className="h-44 overflow-y-auto pr-1 space-y-0.5 scrollbar-thin scrollbar-thumb-muted-foreground/20"
      >
        {options.map((option) => {
          const isSelected = selectedValue === option
          return (
            <button
              key={option}
              ref={isSelected ? selectedItemRef : undefined}
              type="button"
              onClick={() => {
                onSelect(option)
              }}
              className={cn(
                "w-full h-7 rounded-lg text-xs font-mono font-medium flex items-center justify-center transition-colors cursor-pointer",
                isSelected
                  ? "bg-primary text-primary-foreground font-bold shadow-xs"
                  : "hover:bg-muted text-foreground",
              )}
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Renders the themed 24-hour popover time picker replacing native `input[type="time"]`.
 * UI only; popover state, scroll centering, and segment updates live in `useTimePicker`.
 *
 * @param props - Controlled `HH:mm` value, sizing, clearability, and change callback (`ITimePickerProps`).
 */
export function TimePicker({
  id,
  value,
  onChange,
  placeholder = "--:--",
  disabled = false,
  className,
  size = "default",
  clearable = true,
}: ITimePickerProps) {
  const { t } = useLocale()
  const {
    open,
    setOpen,
    parsedHour,
    parsedMinute,
    hoursContainerRef,
    minutesContainerRef,
    selectedHourRef,
    selectedMinuteRef,
    handleSelectHour,
    handleSelectMinute,
    handleSetNow,
    handleClear,
  } = useTimePicker({ value, onChange })

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          className={cn(
            "w-full border border-input bg-background font-normal text-foreground transition-all duration-200 outline-none flex items-center justify-between gap-2 shadow-2xs hover:border-primary/50 focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50",
            getControlSizeClass(size),
            className,
          )}
        >
          <span className={cn("truncate", !value && "text-muted-foreground font-mono")}>
            {value || placeholder}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {clearable && value && !disabled && (
              <span
                role="button"
                tabIndex={0}
                onClick={handleClear}
                className="p-0.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                title={t("timePicker.clearTime")}
              >
                <X className="size-3" />
              </span>
            )}
            <Clock className="size-3.5 text-muted-foreground shrink-0" />
          </div>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-56 p-2 rounded-xl border border-border bg-popover text-popover-foreground shadow-xl z-9999"
      >
        <div className="flex items-center justify-between border-b border-border/60 pb-2 px-1">
          <span className="text-xs font-bold text-foreground">
            {value ? (
              <span className="font-mono text-primary font-extrabold">{value}</span>
            ) : (
              t("timePicker.selectTime")
            )}
          </span>
          <button
            type="button"
            onClick={handleSetNow}
            className="text-[11px] font-semibold text-primary hover:underline px-1.5 py-0.5 rounded-full hover:bg-primary/10 transition-colors"
          >
            {t("timePicker.now")}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2">
          <TimePickerColumn
            label={t("timePicker.hour")}
            options={TIME_PICKER_HOURS}
            selectedValue={parsedHour}
            containerRef={hoursContainerRef}
            selectedItemRef={selectedHourRef}
            onSelect={handleSelectHour}
          />
          <TimePickerColumn
            label={t("timePicker.minute")}
            options={TIME_PICKER_MINUTES}
            selectedValue={parsedMinute}
            containerRef={minutesContainerRef}
            selectedItemRef={selectedMinuteRef}
            onSelect={handleSelectMinute}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}
