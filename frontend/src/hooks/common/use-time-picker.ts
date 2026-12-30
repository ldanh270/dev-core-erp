import { type MouseEvent, useCallback, useEffect, useRef, useState } from "react"

/** Zero-padded 24-hour options (`"00"`..`"23"`) rendered in the hour column. */
export const TIME_PICKER_HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"))

/** Zero-padded minute options (`"00"`..`"59"`) rendered in the minute column. */
export const TIME_PICKER_MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"))

const SCROLL_CENTER_OFFSET_PX = 60
const POPOVER_OPEN_SCROLL_DELAY_MS = 50
const DEFAULT_HOUR = "08"
const DEFAULT_MINUTE = "00"

/** Options accepted by `useTimePicker`. */
export interface IUseTimePickerOptions {
  /** Controlled 24-hour time string formatted as `HH:mm`, or `null`/empty when unset. */
  value?: string | null
  /** Callback invoked with the next `HH:mm` value or an empty string when cleared. */
  onChange?: (time: string) => void
}

/**
 * Manages popover visibility, parsed hour/minute segments, auto-scroll positioning,
 * and selection actions for the custom 24-hour `TimePicker` widget.
 *
 * @param options - Controlled time value and change callback.
 * @returns Popover state, parsed segments, scroll container/item refs, and action handlers.
 */
export function useTimePicker({ value, onChange }: IUseTimePickerOptions) {
  const [open, setOpen] = useState(false)

  const parsedHour = value && value.includes(":") ? value.split(":")[0] : ""
  const parsedMinute = value && value.includes(":") ? value.split(":")[1] : ""

  const hoursContainerRef = useRef<HTMLDivElement>(null)
  const minutesContainerRef = useRef<HTMLDivElement>(null)
  const selectedHourRef = useRef<HTMLButtonElement>(null)
  const selectedMinuteRef = useRef<HTMLButtonElement>(null)

  // Center the active hour and minute buttons after the popover finishes mounting.
  useEffect(() => {
    if (!open) return

    const timer = setTimeout(() => {
      if (hoursContainerRef.current && selectedHourRef.current) {
        hoursContainerRef.current.scrollTop =
          selectedHourRef.current.offsetTop - SCROLL_CENTER_OFFSET_PX
      }
      if (minutesContainerRef.current && selectedMinuteRef.current) {
        minutesContainerRef.current.scrollTop =
          selectedMinuteRef.current.offsetTop - SCROLL_CENTER_OFFSET_PX
      }
    }, POPOVER_OPEN_SCROLL_DELAY_MS)

    return () => {
      clearTimeout(timer)
    }
  }, [open, parsedHour, parsedMinute])

  const handleSelectHour = useCallback(
    (hour: string) => {
      const nextMinute = parsedMinute || DEFAULT_MINUTE
      onChange?.(`${hour}:${nextMinute}`)
    },
    [onChange, parsedMinute],
  )

  const handleSelectMinute = useCallback(
    (minute: string) => {
      const nextHour = parsedHour || DEFAULT_HOUR
      onChange?.(`${nextHour}:${minute}`)
    },
    [onChange, parsedHour],
  )

  const handleSetNow = useCallback(() => {
    const now = new Date()
    const hour = String(now.getHours()).padStart(2, "0")
    const minute = String(now.getMinutes()).padStart(2, "0")
    onChange?.(`${hour}:${minute}`)
  }, [onChange])

  const handleClear = useCallback(
    (e: MouseEvent) => {
      e.stopPropagation()
      onChange?.("")
    },
    [onChange],
  )

  return {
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
  }
}
